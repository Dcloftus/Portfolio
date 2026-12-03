from django.contrib import admin

from .models import Title


@admin.register(Title)
class TitleAdmin(admin.ModelAdmin):
    list_display = ('name', 'kind', 'service', 'vibe', 'day', 'status')
    list_filter = ('service', 'kind', 'vibe', 'status', 'day')
    search_fields = ('name', 'notes')
