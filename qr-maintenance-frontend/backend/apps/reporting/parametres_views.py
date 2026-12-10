from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from .models import Parametre


class ParametreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parametre
        fields = ['cle', 'valeur', 'valeur_booleenne']


class ParametreListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        parametres = Parametre.objects.all()
        serializer = ParametreSerializer(parametres, many=True)
        return Response(serializer.data)

    def patch(self, request):
        for cle, valeur in request.data.items():
            if isinstance(valeur, bool):
                Parametre.set(cle, valeur_booleenne=valeur)
            else:
                Parametre.set(cle, valeur=str(valeur))
        return Response({'message': 'Paramètres mis à jour.'})


class ParametreDetailView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request, cle):
        valeur = Parametre.get(cle)
        return Response({'cle': cle, 'valeur': valeur})

    def patch(self, request, cle):
        valeur = request.data.get('valeur')
        valeur_bool = request.data.get('valeur_booleenne')
        Parametre.set(cle, valeur=valeur, valeur_booleenne=valeur_bool)
        return Response({'message': f'Paramètre {cle} mis à jour.'})
