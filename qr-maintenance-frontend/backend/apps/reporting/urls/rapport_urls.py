
from django.urls import path
from ..rapport_views import RapportPDFView, RapportExcelView

urlpatterns = [
    path('pdf/', RapportPDFView.as_view(), name='rapport_pdf'),
    path('excel/', RapportExcelView.as_view(), name='rapport_excel'),
]
