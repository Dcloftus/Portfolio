from django.db import migrations

# Starter picks so the schedule isn't empty on first load. Edit or delete freely on /watch.
# Fields: name, kind, service, vibe, day ('' = Up next), status, notes
SEED = [
    ('The Great British Baking Show', 'show', 'netflix', 'reality', 'mon', 'queued',
     'Low-stakes, cozy competition. Good Monday reset.'),
    ('Dancing with the Stars', 'show', 'disney', 'reality', 'tue', 'watching',
     'Streams live on Disney+ the night it airs on ABC.'),
    ('Survivor', 'show', 'paramount', 'reality', 'wed', 'queued',
     'New episodes land on Paramount+ the night they air on CBS.'),
    ('Ghosts', 'show', 'paramount', 'comedy', 'thu', 'queued',
     'Ghosts in name only: a warm, funny sitcom, not scary at all.'),
    ('Wicked', 'movie', 'peacock', 'family', 'fri', 'queued', 'Friday movie night.'),
    ('Silo', 'show', 'apple', 'mystery', 'sat', 'queued',
     'If you like From: a twisty, mystery-box show with tension instead of horror.'),
    ('Ted Lasso', 'show', 'apple', 'comedy', 'sun', 'queued', 'Easy Sunday feel-good.'),

    ('From', 'show', 'other', 'scary', '', 'watching',
     'Streams on MGM+, not one of your five. You can add MGM+ as an Apple TV channel.'),
    ('Severance', 'show', 'apple', 'mystery', '', 'queued',
     'Eerie office mystery. Unsettling, never gory.'),
    ('Shrinking', 'show', 'apple', 'comedy', '', 'queued', 'From the Ted Lasso team.'),
    ('The Traitors', 'show', 'peacock', 'reality', '', 'queued',
     'Reality competition crossed with a murder-mystery party game.'),
    ('Poker Face', 'show', 'peacock', 'mystery', '', 'queued',
     'Case-of-the-week detective show; easy to drop in and out of.'),
    ('Parks and Recreation', 'show', 'peacock', 'comedy', '', 'queued', ''),
    ('Nobody Wants This', 'show', 'netflix', 'comedy', '', 'queued', 'Short episodes, great date-night pick.'),
    ('Wednesday', 'show', 'netflix', 'mystery', '', 'queued', 'Spooky style, but more fun than scary.'),
    ('Glass Onion: A Knives Out Mystery', 'movie', 'netflix', 'mystery', '', 'queued', ''),
    ('Percy Jackson and the Olympians', 'show', 'disney', 'family', '', 'queued', ''),
    ('Inside Out 2', 'movie', 'disney', 'family', '', 'queued', ''),
    ('Top Gun: Maverick', 'movie', 'paramount', 'drama', '', 'queued', ''),
    ('Yellowjackets', 'show', 'paramount', 'scary', '', 'queued',
     'The closest thing to From in your lineup, and dark. Needs the Paramount+ with Showtime plan.'),
]


def seed(apps, schema_editor):
    Title = apps.get_model('watchlist', 'Title')
    if Title.objects.exists():
        return
    Title.objects.bulk_create([
        Title(name=n, kind=k, service=s, vibe=v, day=d, status=st, notes=no)
        for n, k, s, v, d, st, no in SEED
    ])


class Migration(migrations.Migration):

    dependencies = [
        ('watchlist', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed, migrations.RunPython.noop),
    ]
