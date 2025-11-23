from django.contrib import admin
from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Admin interface for Review model."""
    
    list_display = ['user', 'lesson', 'rating', 'is_analyzed', 'created_at']
    list_filter = ['rating', 'is_analyzed', 'created_at']
    search_fields = ['user__username', 'lesson__title', 'comment']
    readonly_fields = ['created_at', 'updated_at', 'analyzed_at']
    
    fieldsets = (
        ('Review Information', {
            'fields': ('user', 'lesson', 'rating', 'comment')
        }),
        ('AI Analysis', {
            'fields': ('is_analyzed', 'analysis_data', 'analyzed_at')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
