from django.contrib import admin

from .models import Title


@admin.register(Title)
class TitleAdmin(admin.ModelAdmin):
    list_display = ('name', 'date', 'service', 'kind', 'watched')
    list_filter = ('service', 'kind', 'watched')
    date_hierarchy = 'date'
    search_fields = ('name', 'notes')
