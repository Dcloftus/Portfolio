import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './Watch.css';
import { REGULAR, SERVICES, seasonFor, seasonsInMonth } from './ideas';

// Household movie & TV calendar. Unlisted (no nav link) and gated by a shared passcode
// that the API checks on every request (WATCHLIST_PASSCODE on the server).

const API = `${process.env.REACT_APP_API_BASE_URL}/watchlist/`;
const STORAGE_KEY = 'watchPasscode';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Dates travel as 'YYYY-MM-DD' in local time (toISOString would shift them to UTC)
const pad = n => String(n).padStart(2, '0');
const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = key => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
};
const TODAY_KEY = toKey(new Date());

const EMPTY = { name: '', kind: 'movie', service: 'netflix', date: '', notes: '', watched: false };

function storage(value) {
    try {
        if (value === undefined) return localStorage.getItem(STORAGE_KEY) || '';
        if (value) localStorage.setItem(STORAGE_KEY, value);
        else localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Private browsing; they'll just enter it again next time
    }
    return '';
}

// A title counts as "already planned" if it's saved for later, or dated within ~10
// months of the day in question, so Christmas picks come back around next year.
function plannedNames(titles, day) {
    const cutoff = new Date(day);
    cutoff.setDate(cutoff.getDate() - 300);
    return new Set(
        titles
            .filter(t => !t.date || fromKey(t.date) >= cutoff)
            .map(t => sameName(t.name))
    );
}

const toTitle = ([name, kind, service, notes]) => ({ name, kind, service, notes });

// Compare titles loosely so "Mickey's" and "Mickey’s" count as the same thing
export const sameName = name => name.toLowerCase().replace(/[’‘]/g, "'").trim();

const SAVED_PREVIEW = 8;

const dayLabel = key => fromKey(key).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const editable = t => ({ name: t.name.trim(), kind: t.kind, service: t.service, notes: t.notes });

// Picks something for each empty night (keys sorted, 'YYYY-MM-DD'): seasonal picks first,
// then the saved-for-later list, then the regular rotation. Never repeats a planned title.
// Returns new titles to create and saved titles to move onto a date.
export function planNights(titles, emptyDays, skipIds = []) {
    if (!emptyDays.length) return { creates: [], moves: [] };
    const used = plannedNames(titles, fromKey(emptyDays[0]));
    const savedQueue = titles.filter(t => !t.date && !t.watched && !skipIds.includes(t.id));
    const creates = [];
    const moves = [];

    emptyDays.forEach(key => {
        const season = seasonFor(fromKey(key));
        const fresh = list => list.picks.map(toTitle).find(p => !used.has(sameName(p.name)));
        const pick = (season && fresh(season)) || savedQueue.shift() || fresh(REGULAR);
        if (!pick) return;
        used.add(sameName(pick.name));
        if (pick.id) moves.push({ id: pick.id, date: key });
        else creates.push({ ...pick, date: key });
    });
    return { creates, moves };
}

export default function Watch() {
    const [passcode, setPasscode] = useState(() => storage());
    const [passInput, setPassInput] = useState('');
    const [attempt, setAttempt] = useState(0);
    const [titles, setTitles] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);

    const now = new Date();
    const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
    const [editing, setEditing] = useState(null);
    const [showAllSaved, setShowAllSaved] = useState(false);

    useEffect(() => {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
        const prevTitle = document.title;
        document.title = 'Movie Nights';
        return () => {
            document.head.removeChild(meta);
            document.title = prevTitle;
        };
    }, []);

    const request = useCallback(async (path, options = {}) => {
        const res = await fetch(API + path, {
            ...options,
            headers: { 'Content-Type': 'application/json', 'X-Watchlist-Key': passcode },
        });
        if (res.status === 403) {
            storage(null);
            setPasscode('');
            throw new Error('That passcode didn’t work.');
        }
        if (!res.ok) throw new Error('Couldn’t reach the server. Try again in a minute.');
        return res.status === 204 ? null : res.json();
    }, [passcode]);

    const load = useCallback(() => request('').then(setTitles), [request]);

    useEffect(() => {
        if (!passcode) return;
        load()
            .then(() => {
                storage(passcode);
                setError('');
            })
            .catch(err => setError(err.message));
    }, [passcode, load, attempt]);

    // ----- Derived data -----

    const byDate = useMemo(() => {
        const map = {};
        (titles || []).forEach(t => {
            if (t.date) (map[t.date] = map[t.date] || []).push(t);
        });
        return map;
    }, [titles]);

    const saved = (titles || []).filter(t => !t.date && !t.watched);

    const { year, month } = view;
    const monthName = new Date(year, month, 1).toLocaleString('en-US', { month: 'long' });
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = new Date(year, month, 1).getDay();
    const trailingBlanks = (7 - ((leadingBlanks + daysInMonth) % 7)) % 7;
    const monthDays = Array.from({ length: daysInMonth }, (_, i) => toKey(new Date(year, month, i + 1)));

    const seasons = seasonsInMonth(year, month);
    const blurb = seasons.length ? seasons.map(s => s.blurb).join(' ') : REGULAR.blurb;

    // Ideas shown in the sidebar: this month's seasonal picks, then regulars, minus anything planned
    const ideas = useMemo(() => {
        if (!titles) return [];
        const planned = plannedNames(titles, new Date(year, month, 1));
        const lists = [...seasonsInMonth(year, month), REGULAR];
        return lists.map(list => ({
            label: list.label,
            picks: list.picks.map(toTitle).filter(p => !planned.has(sameName(p.name))),
        })).filter(list => list.picks.length);
    }, [titles, year, month]);

    // ----- Actions -----

    const run = async fn => {
        setBusy(true);
        try {
            await fn();
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const save = form => {
        const original = titles.find(t => t.id === form.id);
        if (original && form.watched && !original.watched && form.date > TODAY_KEY) return replaceNight(form, true);
        return saveForm(form);
    };

    const saveForm = form => run(async () => {
        const body = JSON.stringify({ ...form, name: form.name.trim(), date: form.date || null });
        if (form.id) await request(String(form.id), { method: 'PATCH', body });
        else await request('', { method: 'POST', body });
        setEditing(null);
        await load();
    });

    const remove = form => run(async () => {
        await request(String(form.id), { method: 'DELETE' });
        setEditing(null);
        await load();
    });

    // Takes a title off its upcoming night and puts a fresh pick there instead. Used when you
    // mark something watched ahead of time (already seen it) or hit "Swap for something else".
    // The old title goes to Saved for later, or out of sight if it's been watched.
    const replaceNight = (title, markWatched) => run(async () => {
        const original = titles.find(t => t.id === title.id);
        const date = title.date;
        const after = titles.map(t => (t.id === title.id ? { ...t, date: null, watched: markWatched || t.watched } : t));
        const { creates, moves } = planNights(after, [date], [title.id]);

        await request(String(title.id), {
            method: 'PATCH',
            body: JSON.stringify({ ...editable(title), date: null, watched: markWatched || title.watched }),
        });

        let replacement = null;
        let undoReplacement = async () => {};
        if (creates.length) {
            replacement = await request('', { method: 'POST', body: JSON.stringify(creates[0]) });
            undoReplacement = () => request(String(replacement.id), { method: 'DELETE' });
        } else if (moves.length) {
            replacement = after.find(t => t.id === moves[0].id);
            await request(String(replacement.id), { method: 'PATCH', body: JSON.stringify({ date: date }) });
            undoReplacement = () => request(String(replacement.id), { method: 'PATCH', body: JSON.stringify({ date: null }) });
        }

        setEditing(null);
        await load();

        const first = markWatched ? `Marked ${title.name} as watched` : `Moved ${title.name} to Saved for later`;
        setNotice({
            text: replacement
                ? `${first} and put ${replacement.name} on ${dayLabel(date)}.`
                : `${first}. Out of new ideas for ${dayLabel(date)}, so it's open.`,
            undo: () => run(async () => {
                setNotice(null);
                await undoReplacement();
                await request(String(original.id), {
                    method: 'PATCH',
                    body: JSON.stringify({ ...editable(original), date: original.date, watched: original.watched }),
                });
                await load();
            }),
        });
    });

    // Checking off a future night means "we've already seen it", so that night gets a new pick.
    // Tonight and earlier just get crossed off.
    const toggleWatched = t => {
        if (!t.watched && t.date > TODAY_KEY) return replaceNight(t, true);
        return run(async () => {
            setTitles(ts => ts.map(x => (x.id === t.id ? { ...x, watched: !x.watched } : x)));
            await request(String(t.id), { method: 'PATCH', body: JSON.stringify({ watched: !t.watched }) });
        });
    };

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 10000);
        return () => clearTimeout(timer);
    }, [notice]);

    // Plans every empty night from today to the end of the viewed month: seasonal picks
    // first, then your saved-for-later list, then the regular rotation.
    const fillMonth = () => {
        const start = new Date(year, month, 1) < fromKey(TODAY_KEY) ? fromKey(TODAY_KEY) : new Date(year, month, 1);
        const emptyDays = monthDays.filter(key => fromKey(key) >= start && !byDate[key]);
        if (!emptyDays.length) {
            window.alert(`Every night left in ${monthName} already has something.`);
            return;
        }

        const { creates, moves } = planNights(titles, emptyDays);

        const count = creates.length + moves.length;
        if (!count) {
            window.alert('Out of ideas! Add a few things to your saved list first.');
            return;
        }
        if (!window.confirm(`Plan ${count} empty night${count === 1 ? '' : 's'} in ${monthName}? You can change any of them after.`)) return;

        run(async () => {
            if (creates.length) await request('', { method: 'POST', body: JSON.stringify(creates) });
            await Promise.all(moves.map(m =>
                request(String(m.id), { method: 'PATCH', body: JSON.stringify({ date: m.date }) })
            ));
            await load();
        });
    };

    const shiftMonth = delta => setView(({ year: y, month: m }) => {
        const d = new Date(y, m + delta, 1);
        return { year: d.getFullYear(), month: d.getMonth() };
    });

    // ----- Rendering -----

    if (!passcode || (error && !titles)) {
        return (
            <div className='mn'>
                <form
                    className='mnGate'
                    onSubmit={e => {
                        e.preventDefault();
                        setError('');
                        setPasscode(passInput.trim());
                        setAttempt(a => a + 1);
                    }}
                >
                    <h1>Movie Nights</h1>
                    <label htmlFor='mnPass'>Passcode</label>
                    <input id='mnPass' type='password' value={passInput} onChange={e => setPassInput(e.target.value)} autoFocus />
                    <button className='mnPrimary' type='submit'>Open</button>
                    {error && <p className='mnError'>{error}</p>}
                </form>
            </div>
        );
    }

    if (!titles) return <div className='mn'><p className='mnLoading'>Loading…</p></div>;

    const entry = t => (
        <li key={t.id} className={t.watched ? 'mnEntry watched' : 'mnEntry'}>
            <input
                type='checkbox'
                checked={t.watched}
                onChange={() => toggleWatched(t)}
                aria-label={`Watched ${t.name}`}
            />
            <button className='mnEntryText' onClick={() => setEditing({ ...EMPTY, ...t, date: t.date || '' })}>
                <span className='mnEntryName'>{t.name}</span>
                <span className='mnEntryService'>{SERVICES[t.service]}</span>
            </button>
        </li>
    );

    return (
        <div className='mn'>
            <header className='mnHeader'>
                <div>
                    <p className='mnEyebrow'>Movie Nights</p>
                    <h1>{monthName} {year}</h1>
                    <p className='mnBlurb'>{blurb}</p>
                </div>
                <div className='mnHeaderActions'>
                    <div className='mnMonthNav'>
                        <button onClick={() => shiftMonth(-1)} aria-label='Previous month'>‹</button>
                        <button onClick={() => setView({ year: now.getFullYear(), month: now.getMonth() })}>Today</button>
                        <button onClick={() => shiftMonth(1)} aria-label='Next month'>›</button>
                    </div>
                    <button className='mnSecondary' onClick={fillMonth} disabled={busy}>Fill empty nights</button>
                    <button className='mnPrimary' onClick={() => setEditing({ ...EMPTY })}>Add</button>
                </div>
            </header>

            {error && <p className='mnError'>{error}</p>}

            <div className='mnBody'>
                <main>
                    {/* Desktop: month grid */}
                    <div className='mnGrid'>
                        {WEEKDAYS.map(d => <div key={d} className='mnWeekday'>{d}</div>)}
                        {Array.from({ length: leadingBlanks }, (_, i) => <div key={`b${i}`} className='mnCell blank' />)}
                        {monthDays.map(key => (
                            <div
                                key={key}
                                className={`mnCell${key === TODAY_KEY ? ' today' : ''}${key < TODAY_KEY ? ' past' : ''}`}
                            >
                                <button
                                    className='mnDayNumber'
                                    onClick={() => setEditing({ ...EMPTY, date: key })}
                                    title='Add something on this day'
                                >
                                    {fromKey(key).getDate()}
                                </button>
                                <ul>{(byDate[key] || []).map(entry)}</ul>
                            </div>
                        ))}
                        {Array.from({ length: trailingBlanks }, (_, i) => <div key={`a${i}`} className='mnCell blank' />)}
                    </div>

                    {/* Phone: one row per day */}
                    <ol className='mnAgenda'>
                        {monthDays.map(key => {
                            const date = fromKey(key);
                            const items = byDate[key] || [];
                            return (
                                <li
                                    key={key}
                                    className={`mnAgendaDay${key === TODAY_KEY ? ' today' : ''}${key < TODAY_KEY ? ' past' : ''}`}
                                >
                                    <div className='mnAgendaDate'>
                                        <span>{WEEKDAYS[date.getDay()]}</span>
                                        <strong>{date.getDate()}</strong>
                                    </div>
                                    {items.length ? (
                                        <ul>{items.map(entry)}</ul>
                                    ) : (
                                        <button className='mnAgendaEmpty' onClick={() => setEditing({ ...EMPTY, date: key })}>
                                            Nothing planned
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </main>

                <aside className='mnSide'>
                    <section>
                        <h2>Saved for later</h2>
                        {saved.length ? (
                            <ul className='mnList'>
                                {(showAllSaved ? saved : saved.slice(0, SAVED_PREVIEW)).map(t => (
                                    <li key={t.id}>
                                        <button onClick={() => setEditing({ ...EMPTY, ...t, date: '' })}>
                                            <span className='mnEntryName'>{t.name}</span>
                                            <span className='mnEntryService'>{SERVICES[t.service]}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className='mnMuted'>Nothing saved. Add something without a date and it lands here.</p>
                        )}
                        {saved.length > SAVED_PREVIEW && (
                            <button className='mnLink mnShowAll' onClick={() => setShowAllSaved(v => !v)}>
                                {showAllSaved ? 'Show fewer' : `Show all ${saved.length}`}
                            </button>
                        )}
                    </section>

                    {ideas.map(list => (
                        <section key={list.label}>
                            <h2>{list.label} ideas</h2>
                            <ul className='mnList'>
                                {list.picks.map(p => (
                                    <li key={p.name}>
                                        <button onClick={() => setEditing({ ...EMPTY, ...p })}>
                                            <span className='mnEntryName'>{p.name}</span>
                                            <span className='mnEntryService'>{SERVICES[p.service]}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                    <p className='mnMuted small'>Streaming lineups change, so double-check before movie night.</p>
                    <button
                        className='mnLink'
                        onClick={() => { storage(null); setPasscode(''); setTitles(null); }}
                    >
                        Lock on this device
                    </button>
                </aside>
            </div>

            {editing && (
                <Editor
                    initial={editing}
                    busy={busy}
                    onSave={save}
                    onSwap={form => replaceNight(form, false)}
                    onDelete={remove}
                    onClose={() => setEditing(null)}
                />
            )}

            {notice && (
                <div className='mnNotice' role='status'>
                    <span>{notice.text}</span>
                    <button onClick={notice.undo} disabled={busy}>Undo</button>
                    <button onClick={() => setNotice(null)} aria-label='Dismiss'>×</button>
                </div>
            )}
        </div>
    );
}

function Editor({ initial, busy, onSave, onSwap, onDelete, onClose }) {
    const [form, setForm] = useState(initial);
    const set = field => e => setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    useEffect(() => {
        const onKey = e => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className='mnOverlay' onMouseDown={e => e.target === e.currentTarget && onClose()}>
            <form
                className='mnEditor'
                onSubmit={e => {
                    e.preventDefault();
                    if (form.name.trim()) onSave(form);
                }}
            >
                <h2>{form.id ? 'Edit' : 'Add to the calendar'}</h2>

                <label>
                    Title
                    <input value={form.name} onChange={set('name')} autoFocus={!form.name} required maxLength={200} />
                </label>

                <div className='mnRow'>
                    <label>
                        Date
                        <input type='date' value={form.date} onChange={set('date')} />
                    </label>
                    <label>
                        Where
                        <select value={form.service} onChange={set('service')}>
                            {Object.entries(SERVICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                    </label>
                    <label>
                        Type
                        <select value={form.kind} onChange={set('kind')}>
                            <option value='movie'>Movie</option>
                            <option value='show'>TV show</option>
                        </select>
                    </label>
                </div>
                {!form.date && <p className='mnMuted small'>No date means it goes in Saved for later.</p>}

                <label>
                    Notes
                    <textarea value={form.notes} onChange={set('notes')} rows={2} maxLength={300} />
                </label>

                {form.id && (
                    <label className='mnCheck'>
                        <input type='checkbox' checked={form.watched} onChange={set('watched')} />
                        We watched it
                        {form.date > TODAY_KEY && !initial.watched && (
                            <span className='mnHint'>We’ll pick something else for that night.</span>
                        )}
                    </label>
                )}

                <div className='mnEditorActions'>
                    {form.id && (
                        <button
                            type='button'
                            className='mnDanger'
                            onClick={() => window.confirm(`Remove "${form.name}"?`) && onDelete(form)}
                            disabled={busy}
                        >
                            Remove
                        </button>
                    )}
                    {form.id && initial.date >= TODAY_KEY && !initial.watched && (
                        <button
                            type='button'
                            className='mnSecondary'
                            onClick={() => onSwap({ ...form, date: initial.date })}
                            disabled={busy}
                        >
                            Swap for something else
                        </button>
                    )}
                    <button type='button' className='mnSecondary' onClick={onClose}>Cancel</button>
                    <button type='submit' className='mnPrimary' disabled={busy}>Save</button>
                </div>
            </form>
        </div>
    );
}
