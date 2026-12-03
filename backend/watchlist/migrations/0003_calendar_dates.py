import datetime

from django.db import migrations, models

# December 2026: Christmas through the 25th, then back to regular picks.
# A name already in the list (e.g. Silo from the first seed) gets the date instead of a duplicate.
# Fields: day of December, name, kind, service, notes
DECEMBER_2026 = [
    (3, 'A Charlie Brown Christmas', 'movie', 'apple', 'Only 25 minutes, so it works on a weeknight.'),
    (4, 'Home Alone', 'movie', 'disney', ''),
    (5, 'The Santa Clause', 'movie', 'disney', ''),
    (6, "Mickey's Once Upon a Christmas", 'movie', 'disney', 'Short and sweet.'),
    (7, 'Rudolph the Red-Nosed Reindeer', 'movie', 'paramount', 'The 1964 stop-motion one. Under an hour.'),
    (8, 'The Office: Christmas Party', 'show', 'peacock', 'Season 2, episode 10.'),
    (9, 'Frosty the Snowman', 'movie', 'paramount', 'About 25 minutes.'),
    (10, 'The Santa Clauses', 'show', 'disney', 'Series follow-up to the movies. Start with episode 1.'),
    (11, 'Klaus', 'movie', 'netflix', 'Animated origin story for Santa. Really good.'),
    (12, 'Spirited', 'movie', 'apple', 'Musical take on A Christmas Carol with Will Ferrell and Ryan Reynolds.'),
    (13, 'Home Alone 2: Lost in New York', 'movie', 'disney', ''),
    (14, 'The Office: A Benihana Christmas', 'show', 'peacock', 'Season 3, episodes 10 and 11.'),
    (15, 'Jingle Jangle: A Christmas Journey', 'movie', 'netflix', 'Musical, big and colorful.'),
    (16, 'Noelle', 'movie', 'disney', "Anna Kendrick as Santa's daughter."),
    (17, 'The Christmas Chronicles', 'movie', 'netflix', 'Kurt Russell as Santa.'),
    (18, 'Love Actually', 'movie', 'peacock', 'Date night.'),
    (19, 'Miracle on 34th Street', 'movie', 'disney', 'The 1947 original.'),
    (20, 'The Christmas Chronicles 2', 'movie', 'netflix', ''),
    (21, 'The Grinch', 'movie', 'peacock', 'The 2018 animated one.'),
    (22, 'Single All the Way', 'movie', 'netflix', 'Easy holiday rom-com.'),
    (23, 'The Santa Clause 2', 'movie', 'disney', ''),
    (24, 'The Muppet Christmas Carol', 'movie', 'disney', 'Christmas Eve.'),
    (25, 'How the Grinch Stole Christmas', 'movie', 'peacock', 'The Jim Carrey one. Merry Christmas!'),
    (26, 'Wake Up Dead Man: A Knives Out Mystery', 'movie', 'netflix', 'Back to regular picks.'),
    (27, 'Silo', 'show', 'apple', ''),
    (28, 'Severance', 'show', 'apple', ''),
    (29, 'Nobody Wants This', 'show', 'netflix', ''),
    (30, 'Shrinking', 'show', 'apple', ''),
    (31, 'Glass Onion: A Knives Out Mystery', 'movie', 'netflix', "New Year's Eve party movie."),
]


def to_calendar(apps, schema_editor):
    Title = apps.get_model('watchlist', 'Title')

    # The weekday schedule no longer applies; everything starts out saved for later
    for title in Title.objects.all():
        title.watched = title.status == 'watched'
        title.save(update_fields=['watched'])

    for day, name, kind, service, notes in DECEMBER_2026:
        date = datetime.date(2026, 12, day)
        existing = Title.objects.filter(name__iexact=name, date__isnull=True).first()
        if existing:
            existing.date = date
            existing.save(update_fields=['date'])
        else:
            Title.objects.create(name=name, kind=kind, service=service, date=date, notes=notes)


class Migration(migrations.Migration):

    dependencies = [
        ('watchlist', '0002_seed_titles'),
    ]

    operations = [
        migrations.AddField(
            model_name='title',
            name='date',
            field=models.DateField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='title',
            name='watched',
            field=models.BooleanField(default=False),
        ),
        migrations.RunPython(to_calendar, migrations.RunPython.noop),
        migrations.RemoveField(model_name='title', name='day'),
        migrations.RemoveField(model_name='title', name='status'),
        migrations.RemoveField(model_name='title', name='vibe'),
        migrations.AlterField(
            model_name='title',
            name='kind',
            field=models.CharField(choices=[('show', 'TV show'), ('movie', 'Movie')], default='movie', max_length=10),
        ),
        migrations.AlterModelOptions(
            name='title',
            options={'ordering': ['date', 'created', 'id']},
        ),
    ]
