import datetime

from django.db import migrations, models

# Now that we have HBO Max and Hulu, swap a few December 2026 nights for the classics
# that live there. Only touches a night that still has the original, unwatched pick.
# (day, original name, new name, kind, service, notes)
SWAPS = [
    (16, 'Noelle', 'Elf', 'movie', 'hbo', ''),
    (20, 'The Christmas Chronicles 2', "National Lampoon's Christmas Vacation", 'movie', 'hbo', ''),
    (22, 'Single All the Way', 'Happiest Season', 'movie', 'hulu', 'Holiday rom-com with Kristen Stewart.'),
    (23, 'The Santa Clause 2', 'A Christmas Story', 'movie', 'hbo', ''),
]


def swap_december(apps, schema_editor):
    Title = apps.get_model('watchlist', 'Title')
    for day, old, new, kind, service, notes in SWAPS:
        date = datetime.date(2026, 12, day)
        if Title.objects.filter(name=old, date=date, watched=False).delete()[0]:
            Title.objects.create(name=new, kind=kind, service=service, date=date, notes=notes)


class Migration(migrations.Migration):

    dependencies = [
        ('watchlist', '0003_calendar_dates'),
    ]

    operations = [
        migrations.AlterField(
            model_name='title',
            name='service',
            field=models.CharField(choices=[('apple', 'Apple TV'), ('disney', 'Disney+'), ('netflix', 'Netflix'), ('peacock', 'Peacock'), ('paramount', 'Paramount+'), ('hulu', 'Hulu'), ('hbo', 'HBO Max'), ('other', 'Other')], max_length=20),
        ),
        migrations.RunPython(swap_december, migrations.RunPython.noop),
    ]
