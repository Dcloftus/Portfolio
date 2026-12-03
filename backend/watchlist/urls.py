from django.urls import path

from . import views

urlpatterns = [
    path('', views.titles, name='watchlist-titles'),
    path('<int:pk>', views.title_detail, name='watchlist-title-detail'),
]
