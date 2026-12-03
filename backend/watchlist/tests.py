import datetime

from django.test import TestCase, override_settings

from .models import Title

KEY = {'HTTP_X_WATCHLIST_KEY': 'popcorn'}


@override_settings(WATCHLIST_PASSCODE='popcorn')
class WatchlistApiTests(TestCase):
    def test_requires_passcode(self):
        self.assertEqual(self.client.get('/watchlist/').status_code, 403)
        self.assertEqual(self.client.get('/watchlist/', HTTP_X_WATCHLIST_KEY='nope').status_code, 403)

    @override_settings(WATCHLIST_PASSCODE='')
    def test_disabled_without_passcode(self):
        self.assertEqual(self.client.get('/watchlist/', HTTP_X_WATCHLIST_KEY='').status_code, 503)

    def test_december_is_planned(self):
        self.assertEqual(Title.objects.get(date=datetime.date(2026, 12, 4)).name, 'Home Alone')
        # Seeded picks reuse the existing row instead of duplicating it
        self.assertEqual(Title.objects.filter(name='Silo').count(), 1)
        self.assertEqual(Title.objects.get(name='Silo').date, datetime.date(2026, 12, 27))
        self.assertIsNone(Title.objects.get(name='Ted Lasso').date)
        # HBO Max / Hulu swaps
        self.assertEqual(Title.objects.get(date=datetime.date(2026, 12, 16)).name, 'Elf')
        self.assertEqual(Title.objects.get(date=datetime.date(2026, 12, 22)).service, 'hulu')
        self.assertFalse(Title.objects.filter(name='Noelle').exists())

    def test_create_update_delete(self):
        res = self.client.post('/watchlist/', {'name': 'Bluey', 'kind': 'show', 'service': 'disney'},
                               content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 201)
        pk = res.json()['id']
        self.assertIsNone(res.json()['date'])

        res = self.client.patch(f'/watchlist/{pk}', {'date': '2027-01-08', 'watched': True},
                                content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Title.objects.get(pk=pk).date, datetime.date(2027, 1, 8))

        res = self.client.patch(f'/watchlist/{pk}', {'date': 'someday'}, content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 400)

        self.assertEqual(self.client.delete(f'/watchlist/{pk}', **KEY).status_code, 204)
        self.assertFalse(Title.objects.filter(pk=pk).exists())

    def test_bulk_create(self):
        res = self.client.post('/watchlist/', [
            {'name': 'A', 'service': 'netflix', 'date': '2027-01-01'},
            {'name': 'B', 'service': 'apple', 'date': '2027-01-02'},
        ], content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 201)
        self.assertEqual(len(res.json()), 2)
