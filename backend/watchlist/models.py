from django.db import models


class Title(models.Model):
    """A movie or show on the household watch schedule."""

    KIND_CHOICES = [('show', 'TV show'), ('movie', 'Movie')]
    SERVICE_CHOICES = [
        ('apple', 'Apple TV'),
        ('disney', 'Disney+'),
        ('netflix', 'Netflix'),
        ('peacock', 'Peacock'),
        ('paramount', 'Paramount+'),
        ('other', 'Other'),
    ]
    VIBE_CHOICES = [
        ('reality', 'Reality & competition'),
        ('comedy', 'Comedy'),
        ('drama', 'Drama'),
        ('mystery', 'Mystery & thriller'),
        ('family', 'Feel-good & family'),
        ('scary', 'Scary'),
    ]
    # Blank day means it sits in the "Up next" backlog
    DAY_CHOICES = [
        ('mon', 'Monday'),
        ('tue', 'Tuesday'),
        ('wed', 'Wednesday'),
        ('thu', 'Thursday'),
        ('fri', 'Friday'),
        ('sat', 'Saturday'),
        ('sun', 'Sunday'),
    ]
    STATUS_CHOICES = [
        ('queued', 'Want to watch'),
        ('watching', 'Watching'),
        ('watched', 'Watched'),
    ]

    name = models.CharField(max_length=200)
    kind = models.CharField(max_length=10, choices=KIND_CHOICES, default='show')
    service = models.CharField(max_length=20, choices=SERVICE_CHOICES)
    vibe = models.CharField(max_length=20, choices=VIBE_CHOICES, default='drama')
    day = models.CharField(max_length=3, choices=DAY_CHOICES, blank=True, default='')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='queued')
    notes = models.CharField(max_length=300, blank=True, default='')
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created', 'id']

    def __str__(self):
        return self.name
