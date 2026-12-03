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

    def test_lists_seeded_titles(self):
        res = self.client.get('/watchlist/', **KEY)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(any(t['name'] == 'Dancing with the Stars' for t in res.json()))

    def test_create_update_delete(self):
        res = self.client.post('/watchlist/', {'name': 'Bluey', 'kind': 'show', 'service': 'disney',
                                               'vibe': 'family'}, content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 201)
        pk = res.json()['id']
        self.assertEqual(res.json()['day'], '')

        res = self.client.patch(f'/watchlist/{pk}', {'day': 'fri', 'status': 'watching'},
                                content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Title.objects.get(pk=pk).day, 'fri')

        res = self.client.patch(f'/watchlist/{pk}', {'day': 'someday'}, content_type='application/json', **KEY)
        self.assertEqual(res.status_code, 400)

        self.assertEqual(self.client.delete(f'/watchlist/{pk}', **KEY).status_code, 204)
        self.assertFalse(Title.objects.filter(pk=pk).exists())
