from django.urls import path
from ..views_public import (
    PublicConfigurationView,
    PublicEquipementView,
    PublicSignalerPanneView,
    PublicResolverCodeView,
    EquipementQRCodeView,
)

app_name = 'public'

urlpatterns = [
    path('configuration/', PublicConfigurationView.as_view(), name='public-configuration'),
    path('equipements/<uuid:public_id>/', PublicEquipementView.as_view(), name='public-equipement'),
    path('equipements/<uuid:public_id>/pannes/', PublicSignalerPanneView.as_view(), name='public-signaler-panne'),
    path('resoudre-code/', PublicResolverCodeView.as_view(), name='public-resoudre-code'),
    path('equipements/<uuid:public_id>/qr-code/', EquipementQRCodeView.as_view(), name='public-qr-code'),
]
