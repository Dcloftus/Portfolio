from django.db import models


class Title(models.Model):
    """A movie or show on the household calendar. No date means it's saved for later."""

    KIND_CHOICES = [('show', 'TV show'), ('movie', 'Movie')]
    SERVICE_CHOICES = [
        ('apple', 'Apple TV'),
        ('disney', 'Disney+'),
        ('netflix', 'Netflix'),
        ('peacock', 'Peacock'),
        ('paramount', 'Paramount+'),
        ('hulu', 'Hulu'),
        ('hbo', 'HBO Max'),
        ('other', 'Other'),
    ]

    name = models.CharField(max_length=200)
    kind = models.CharField(max_length=10, choices=KIND_CHOICES, default='movie')
    service = models.CharField(max_length=20, choices=SERVICE_CHOICES)
    date = models.DateField(null=True, blank=True)
    watched = models.BooleanField(default=False)
    notes = models.CharField(max_length=300, blank=True, default='')
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date', 'created', 'id']

    def __str__(self):
        return self.name
