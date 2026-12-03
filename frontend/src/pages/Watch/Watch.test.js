import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Watch, { planNights, sameName } from './Watch';
import { seasonFor } from './ideas';

const days = (y, m, from, to) =>
    Array.from({ length: to - from + 1 }, (_, i) => `${y}-${String(m).padStart(2, '0')}-${String(from + i).padStart(2, '0')}`);

test('seasons switch from Christmas to regular after the 25th', () => {
    expect(seasonFor(new Date(2026, 11, 25)).key).toBe('christmas');
    expect(seasonFor(new Date(2026, 11, 26))).toBeNull();
    expect(seasonFor(new Date(2027, 9, 31)).key).toBe('halloween');
});

test('fills Christmas nights with Christmas picks, then saved titles, then regulars', () => {
    const titles = [
        { id: 1, name: 'Home Alone', date: '2026-12-04', watched: false },
        { id: 2, name: 'Bluey', date: null, watched: false },
        { id: 3, name: 'Ted Lasso', date: null, watched: false },
        { id: 4, name: 'Old thing', date: null, watched: true },
    ];
    const { creates, moves } = planNights(titles, days(2026, 12, 24, 28));

    // 24th and 25th: Christmas picks, skipping ones already planned
    expect(creates.slice(0, 2).map(c => c.date)).toEqual(['2026-12-24', '2026-12-25']);
    expect(creates.map(c => c.name)).not.toContain('Home Alone');
    // 26th onward: saved list first (unwatched only), then regular picks
    expect(moves).toEqual([{ id: 2, date: '2026-12-26' }, { id: 3, date: '2026-12-27' }]);
    expect(creates[2]).toMatchObject({ name: 'Silo', date: '2026-12-28', service: 'apple' });
});

test('Christmas picks come back the next year but never repeat within the season', () => {
    const titles = [{ id: 1, name: 'A Charlie Brown Christmas', date: '2026-12-03', watched: true }];
    expect(planNights(titles, days(2026, 12, 4, 4)).creates[0].name).not.toBe('A Charlie Brown Christmas');
    expect(planNights(titles, days(2027, 12, 1, 1)).creates[0].name).toBe('A Charlie Brown Christmas');
});

test('runs out gracefully', () => {
    const { creates, moves } = planNights([], days(2027, 1, 1, 31));
    expect(moves).toHaveLength(0);
    expect(creates.length).toBeLessThan(31);
    expect(new Set(creates.map(c => c.name)).size).toBe(creates.length);
});

test('matches names regardless of apostrophe style', () => {
    expect(sameName('Mickey’s Once Upon a Christmas')).toBe(sameName("Mickey's once upon a Christmas"));
});

test('shows tonight’s pick after unlocking', async () => {
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    localStorage.setItem('watchPasscode', 'popcorn');
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve([{ id: 1, name: 'Klaus', kind: 'movie', service: 'netflix', date: key, watched: false, notes: '' }]),
    });
    render(<Watch />);
    expect((await screen.findAllByText('Klaus')).length).toBeGreaterThan(0);
    expect(global.fetch.mock.calls[0][1].headers['X-Watchlist-Key']).toBe('popcorn');
});

test('replacing a night skips the title being replaced', () => {
    const titles = [
        { id: 1, name: 'Silo', date: null, watched: false },
        { id: 2, name: 'Bluey', date: null, watched: false },
    ];
    const { moves } = planNights(titles, ['2027-01-10'], [1]);
    expect(moves).toEqual([{ id: 2, date: '2027-01-10' }]);
});

const keyFor = date =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

test('checking off a future night swaps in something new, and Undo puts it back', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const key = keyFor(tomorrow);
    let rows = [{ id: 1, name: 'Klaus', kind: 'movie', service: 'netflix', date: key, watched: false, notes: '' }];

    localStorage.setItem('watchPasscode', 'popcorn');
    global.fetch = jest.fn(async (url, options = {}) => {
        const method = options.method || 'GET';
        const body = options.body ? JSON.parse(options.body) : null;
        const id = Number(url.split('/').pop());
        if (method === 'POST') {
            const made = { id: 99, watched: false, ...body };
            rows = [...rows, made];
            return { ok: true, status: 201, json: async () => made };
        }
        if (method === 'PATCH') rows = rows.map(r => (r.id === id ? { ...r, ...body } : r));
        if (method === 'DELETE') {
            rows = rows.filter(r => r.id !== id);
            return { ok: true, status: 204 };
        }
        return { ok: true, status: 200, json: async () => rows };
    });

    render(<Watch />);
    // Tomorrow may be next month; the calendar opens on the current one
    if (tomorrow.getDate() === 1) fireEvent.click(await screen.findByLabelText('Next month'));
    fireEvent.click((await screen.findAllByLabelText('Watched Klaus'))[0]);

    expect(await screen.findByText(/Marked Klaus as watched and put .+ on/)).toBeInTheDocument();
    expect(rows.find(r => r.id === 1)).toMatchObject({ watched: true, date: null });
    const replacement = rows.find(r => r.id === 99);
    expect(replacement.date).toBe(key);
    expect(replacement.name).not.toBe('Klaus');

    fireEvent.click(screen.getByText('Undo'));
    await waitFor(() => expect(rows).toHaveLength(1));
    expect(rows[0]).toMatchObject({ id: 1, watched: false, date: key });
});
