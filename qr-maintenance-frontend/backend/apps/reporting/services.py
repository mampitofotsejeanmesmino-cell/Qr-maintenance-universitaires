
from django.http import FileResponse
from django.views import View
from django.conf import settings
from django.utils import timezone
from datetime import datetime

import io
import os

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.enums import TA_CENTER, TA_LEFT

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill


def generer_pdf_rapport(
    titre,
    etablissement,
    date_debut,
    date_fin,
    indicateurs,
    donnees_pannes,
    donnees_interventions,
    fichier_sortie
):
    doc = SimpleDocTemplate(
        fichier_sortie,
        pagesize=A4,
        rightMargin=2*cm,
        leftMargin=2*cm,
        topMargin=2*cm,
        bottomMargin=2*cm,
    )
    styles = getSampleStyleSheet()
    elements = []
    elements.append(Spacer(1, 2*cm))
    elements.append(Paragraph(etablissement, styles['Title']))
    elements.append(Spacer(1, 0.5*cm))
    elements.append(Paragraph(titre, styles['Heading2']))
    elements.append(Spacer(1, 1*cm))
    elements.append(Paragraph(f'Genere le : {datetime.now().strftime('%d/%m/%Y a %H:%M')}', styles['Normal']))
    elements.append(Paragraph(f'Période : du {date_debut} au {date_fin}', styles['Normal']))
    elements.append(Spacer(1, 1*cm))
    elements.append(Paragraph('Indicateurs Principaux', styles['Heading2']))
    elements.append(Spacer(1, 0.5*cm))
    if isinstance(indicateurs, dict):
        ind_data = [['Indicateur', 'Valeur']]
        for key, value in indicateurs.items():
            ind_data.append([key, value])
        table = Table(ind_data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ]))
        elements.append(table)
    elements.append(Spacer(1, 1*cm))
    if donnees_pannes:
        elements.append(Paragraph('Referentiels des pannes', styles['Heading2']))
        elements.append(Spacer(1, 0.5*cm))
        if isinstance(donnees_pannes, list):
            data = [['Reference', 'Titre', 'Equipement', 'Date', 'Prio', 'Statut']]
            for p in donnees_pannes:
                data.append([
                    p.get('reference', ''),
                    p.get('titre', '')[:50],
                    p.get('equipement', '')[:30],
                    str(p.get('date_declaration', ''))[:10],
                    p.get('priorite', ''),
                    p.get('statut', ''),
                ])
            table = Table(data)
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
                ('FONTSIZE', (0, 0), (-1, -1), 8),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ]))
            elements.append(table)
    if donnees_interventions:
        elements.append(Paragraph('Referentiels des interventions', styles['Heading2']))
        elements.append(Spacer(1, 0.5*cm))
        if isinstance(donnees_interventions, list):
            data = [['Reference', 'Panne', 'Technicien', 'Statut', 'Date', 'Priorite']]
            for i in donnees_interventions:
                data.append([
                    i.get('reference', ''),
                    i.get('panne', '')[:50],
                    i.get('technicien', '')[:30],
                    i.get('statut', ''),
                    str(i.get('date_affectation', ''))[:10],
                    i.get('priorite', ''),
                ])
            table = Table(data)
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
                ('FONTSIZE', (0, 0), (-1, -1), 8),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ]))
            elements.append(table)
    doc.build(elements)


class RapportPDFView(View):
    def get(self, request):
        return Response({'message': 'Endpoint a venir.'})


class RapportExcelView(View):
    def get(self, request):
        return Response({'message': 'Endpoint a venir.'})
