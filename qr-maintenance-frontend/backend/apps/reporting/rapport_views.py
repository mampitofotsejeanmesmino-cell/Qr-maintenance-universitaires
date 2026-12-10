import io
from datetime import datetime, timedelta
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter


def _get_filtered_querysets(request):
    date_debut = request.query_params.get("date_debut")
    date_fin = request.query_params.get("date_fin")
    salle_id = request.query_params.get("salle")
    categorie_id = request.query_params.get("categorie")

    now = timezone.now()
    if not date_debut:
        date_debut = (now - timedelta(days=180)).date()
    if not date_fin:
        date_fin = now.date()

    pannes = Panne.objects.select_related("equipement", "equipement__salle", "equipement__categorie", "technicien")
    interventions = Intervention.objects.select_related("panne", "panne__equipement", "technicien")
    equipements = Equipement.objects.filter(is_archived=False)

    if date_debut:
        pannes = pannes.filter(date_declaration__date__gte=date_debut)
        interventions = interventions.filter(date_affectation__date__gte=date_debut)
    if date_fin:
        pannes = pannes.filter(date_declaration__date__lte=date_fin)
        interventions = interventions.filter(date_affectation__date__lte=date_fin)
    if salle_id:
        pannes = pannes.filter(equipement__salle_id=salle_id)
        interventions = interventions.filter(panne__equipement__salle_id=salle_id)
        equipements = equipements.filter(salle_id=salle_id)
    if categorie_id:
        pannes = pannes.filter(equipement__categorie_id=categorie_id)
        interventions = interventions.filter(panne__equipement__categorie_id=categorie_id)
        equipements = equipements.filter(categorie_id=categorie_id)

    return pannes, interventions, equipements, date_debut, date_fin


def _safe_excel_value(value):
    if isinstance(value, str) and value and value[0] in ("=", "+", "-", "@"):
        return chr(39) + value
    return value


class RapportPDFView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        pannes, interventions, equipements, date_debut, date_fin = _get_filtered_querysets(request)

        etablissement = "Universite - Service de la Maintenance"
        titre = "Rapport de maintenance - du " + str(date_debut) + " au " + str(date_fin)

        total_pannes = pannes.count()
        pannes_ouvertes = pannes.filter(statut__in=["declaree", "affectee", "en_cours"]).count()
        pannes_resolues = pannes.filter(statut="resolue").count()
        pannes_cloturees = pannes.filter(statut="cloturee").count()
        interventions_total = interventions.count()
        interventions_terminees = interventions.filter(statut="terminee").count()
        total_equipements = equipements.count()
        equipements_en_panne = equipements.filter(statut="en_panne").count()

        if total_pannes > 0:
            taux_resolution = round((pannes_resolues + pannes_cloturees) / total_pannes * 100, 2)
        else:
            taux_resolution = 0

        indicateurs = {
            "Total equipements": total_equipements,
            "Equipements en panne": equipements_en_panne,
            "Total pannes": total_pannes,
            "Pannes ouvertes": pannes_ouvertes,
            "Pannes resolues": pannes_resolues,
            "Pannes cloturees": pannes_cloturees,
            "Total interventions": interventions_total,
            "Interventions terminees": interventions_terminees,
            "Taux de resolution": str(taux_resolution) + "%",
        }

        donnees_pannes = []
        for p in pannes[:100]:
            equipement_nom = ""
            if p.equipement:
                equipement_nom = p.equipement.code_inventaire + " - " + p.equipement.nom
            donnees_pannes.append({
                "reference": p.reference,
                "titre": p.titre,
                "equipement": equipement_nom,
                "date_declaration": p.date_declaration.strftime("%d/%m/%Y") if p.date_declaration else "",
                "priorite": p.get_priorite_display() if hasattr(p, "get_priorite_display") else p.priorite,
                "statut": p.get_statut_display() if hasattr(p, "get_statut_display") else p.statut,
            })

        donnees_interventions = []
        for i in interventions[:100]:
            panne_ref = ""
            technicien_nom = ""
            if i.panne:
                panne_ref = i.panne.reference
            if i.technicien:
                technicien_nom = i.technicien.first_name + " " + i.technicien.last_name
            donnees_interventions.append({
                "reference": i.reference,
                "panne": panne_ref,
                "technicien": technicien_nom,
                "statut": i.get_statut_display() if hasattr(i, "get_statut_display") else i.statut,
                "date_affectation": i.date_affectation.strftime("%d/%m/%Y") if i.date_affectation else "",
                "priorite": i.panne.get_priorite_display() if i.panne and hasattr(i.panne, "get_priorite_display") else "",
            })

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=2*cm,
            leftMargin=2*cm,
            topMargin=2*cm,
            bottomMargin=2*cm,
        )
        styles = getSampleStyleSheet()
        elements = []
        elements.append(Spacer(1, 1*cm))
        elements.append(Paragraph(etablissement, styles["Title"]))
        elements.append(Spacer(1, 0.5*cm))
        elements.append(Paragraph(titre, styles["Heading2"]))
        elements.append(Spacer(1, 0.8*cm))
        elements.append(Paragraph("Genere le : " + datetime.now().strftime("%d/%m/%Y a %H:%M"), styles["Normal"]))
        elements.append(Paragraph("Periode : du " + str(date_debut) + " au " + str(date_fin), styles["Normal"]))
        elements.append(Spacer(1, 1*cm))

        elements.append(Paragraph("Indicateurs Principaux", styles["Heading2"]))
        elements.append(Spacer(1, 0.5*cm))
        ind_data = [["Indicateur", "Valeur"]]
        for key, value in indicateurs.items():
            ind_data.append([key, str(value)])
        table = Table(ind_data, colWidths=[7*cm, 8*cm])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("GRID", (0, 0), (-1, -1), 1, colors.black),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
        ]))
        elements.append(table)
        elements.append(Spacer(1, 1*cm))

        if donnees_pannes:
            elements.append(Paragraph("Referentiels des pannes", styles["Heading2"]))
            elements.append(Spacer(1, 0.5*cm))
            data = [["Reference", "Titre", "Equipement", "Date", "Priorite", "Statut"]]
            for p in donnees_pannes:
                data.append([
                    p["reference"],
                    p["titre"][:40],
                    p["equipement"][:35],
                    p["date_declaration"],
                    p["priorite"],
                    p["statut"],
                ])
            table = Table(data, colWidths=[2.2*cm, 3.5*cm, 3.5*cm, 2*cm, 1.8*cm, 1.8*cm])
            table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.black),
                ("FONTSIZE", (0, 0), (-1, -1), 7),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]))
            elements.append(table)
            elements.append(Spacer(1, 1*cm))

        if donnees_interventions:
            elements.append(Paragraph("Referentiels des interventions", styles["Heading2"]))
            elements.append(Spacer(1, 0.5*cm))
            data = [["Reference", "Panne", "Technicien", "Statut", "Date", "Priorite"]]
            for i in donnees_interventions:
                data.append([
                    i["reference"],
                    i["panne"][:35],
                    i["technicien"][:30],
                    i["statut"],
                    i["date_affectation"],
                    i["priorite"],
                ])
            table = Table(data, colWidths=[2.2*cm, 3*cm, 2.8*cm, 2*cm, 2*cm, 1.8*cm])
            table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.black),
                ("FONTSIZE", (0, 0), (-1, -1), 7),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]))
            elements.append(table)

        doc.build(elements)
        buffer.seek(0)

        response = HttpResponse(buffer.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = "attachment; filename=" + chr(34) + "rapport_maintenance_" + str(date_debut) + "_au_" + str(date_fin) + ".pdf" + chr(34)
        return response


class RapportExcelView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        pannes, interventions, equipements, date_debut, date_fin = _get_filtered_querysets(request)

        wb = Workbook()

        ws1 = wb.active
        ws1.title = "Synthese"

        total_pannes = pannes.count()
        pannes_ouvertes = pannes.filter(statut__in=["declaree", "affectee", "en_cours"]).count()
        pannes_resolues = pannes.filter(statut="resolue").count()
        pannes_cloturees = pannes.filter(statut="cloturee").count()
        interventions_total = interventions.count()
        interventions_terminees = interventions.filter(statut="terminee").count()
        total_equipements = equipements.count()
        equipements_en_panne = equipements.filter(statut="en_panne").count()

        if total_pannes > 0:
            taux_resolution = round((pannes_resolues + pannes_cloturees) / total_pannes * 100, 2)
        else:
            taux_resolution = 0

        headers1 = ["Indicateur", "Valeur"]
        rows1 = [
            ["Periode", "du " + str(date_debut) + " au " + str(date_fin)],
            ["Total equipements", total_equipements],
            ["Equipements en panne", equipements_en_panne],
            ["Total pannes", total_pannes],
            ["Pannes ouvertes", pannes_ouvertes],
            ["Pannes resolues", pannes_resolues],
            ["Pannes cloturees", pannes_cloturees],
            ["Total interventions", interventions_total],
            ["Interventions terminees", interventions_terminees],
            ["Taux de resolution (%)", taux_resolution],
            ["Genere le", datetime.now().strftime("%d/%m/%Y a %H:%M")],
        ]

        header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
        header_alignment = Alignment(horizontal="center", vertical="center")

        for col, header in enumerate(headers1, 1):
            cell = ws1.cell(row=1, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment

        for row_idx, (label, value) in enumerate(rows1, 2):
            ws1.cell(row=row_idx, column=1, value=label)
            ws1.cell(row=row_idx, column=2, value=_safe_excel_value(value))

        for col_idx, width in enumerate([30, 20], 1):
            ws1.column_dimensions[get_column_letter(col_idx)].width = width

        ws2 = wb.create_sheet("Pannes")
        headers2 = ["Reference", "Equipement", "Salle", "Categorie", "Titre", "Priorite", "Statut", "Date declaration", "Declarant", "Technicien"]
        for col, header in enumerate(headers2, 1):
            cell = ws2.cell(row=1, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment

        for row_idx, p in enumerate(pannes[:500], 2):
            equipement = p.equipement
            salle = equipement.salle if equipement else None
            categorie = equipement.categorie if equipement else None
            declarant = p.declarant
            technicien = p.technicien
            row = [
                p.reference,
                (equipement.code_inventaire + " - " + equipement.nom) if equipement else "",
                (salle.nom + " (" + salle.batiment + ")") if salle else "",
                (categorie.nom if categorie else ""),
                _safe_excel_value(p.titre),
                (p.get_priorite_display() if hasattr(p, "get_priorite_display") else p.priorite),
                (p.get_statut_display() if hasattr(p, "get_statut_display") else p.statut),
                p.date_declaration.strftime("%d/%m/%Y %H:%M") if p.date_declaration else "",
                (declarant.first_name + " " + declarant.last_name) if declarant else "Visiteur",
                (technicien.first_name + " " + technicien.last_name) if technicien else "",
            ]
            for col_idx, value in enumerate(row, 1):
                ws2.cell(row=row_idx, column=col_idx, value=_safe_excel_value(value))

        for col_idx, width in enumerate([15, 30, 25, 20, 40, 12, 15, 20, 20, 20], 1):
            ws2.column_dimensions[get_column_letter(col_idx)].width = width


        ws3 = wb.create_sheet("Interventions")
        headers3 = ["Reference", "Panne", "Equipement", "Technicien", "Statut", "Priorite", "Date affectation", "Date resolution", "Cout", "Pieces remplacees"]
        for col, header in enumerate(headers3, 1):
            cell = ws3.cell(row=1, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment

        for row_idx, i in enumerate(interventions[:500], 2):
            panne = i.panne
            equipement = panne.equipement if panne else None
            technicien = i.technicien
            row = [
                i.reference,
                (panne.reference if panne else ""),
                ((equipement.code_inventaire + " - " + equipement.nom) if equipement else ""),
                (technicien.first_name + " " + technicien.last_name) if technicien else "",
                (i.get_statut_display() if hasattr(i, "get_statut_display") else i.statut),
                (panne.get_priorite_display() if panne and hasattr(panne, "get_priorite_display") else ""),
                i.date_affectation.strftime("%d/%m/%Y %H:%M") if i.date_affectation else "",
                i.date_resolution.strftime("%d/%m/%Y %H:%M") if i.date_resolution else "",
                (float(i.cout) if i.cout is not None else ""),
                _safe_excel_value(i.pieces_remplacees) if i.pieces_remplacees else "",
            ]
            for col_idx, value in enumerate(row, 1):
                ws3.cell(row=row_idx, column=col_idx, value=_safe_excel_value(value))

        for col_idx, width in enumerate([15, 15, 30, 25, 15, 12, 20, 20, 12, 40], 1):
            ws3.column_dimensions[get_column_letter(col_idx)].width = width

        buffer = io.BytesIO()
        wb.save(buffer)
        buffer.seek(0)

        response = HttpResponse(
            buffer.getvalue(),
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        response["Content-Disposition"] = "attachment; filename=" + chr(34) + "rapport_maintenance_" + str(date_debut) + "_au_" + str(date_fin) + ".xlsx" + chr(34)
        return response

