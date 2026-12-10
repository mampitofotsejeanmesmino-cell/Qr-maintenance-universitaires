from django.urls import path
from ..parametres_views import ParametreListView, ParametreDetailView

app_name = 'reporting'

urlpatterns = [
    path('parametres/', ParametreListView.as_view(), name='parametre-list'),
    path('parametres/<str:cle>/', ParametreDetailView.as_view(), name='parametre-detail'),
]
