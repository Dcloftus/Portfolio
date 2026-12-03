import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './Watch.css';

// Household TV & movie schedule. Unlisted (not in the nav) and gated by a shared
// passcode that the API checks on every request (WATCHLIST_PASSCODE on the server).

const API = `${process.env.REACT_APP_API_BASE_URL}/watchlist/`;
const STORAGE_KEY = 'watchPasscode';

const SERVICES = {
    apple: 'Apple TV',
    disney: 'Disney+',
    netflix: 'Netflix',
    peacock: 'Peacock',
    paramount: 'Paramount+',
    other: 'Other',
};

const VIBES = {
    reality: 'Reality & competition',
    comedy: 'Comedy',
    drama: 'Drama',
    mystery: 'Mystery & thriller',
    family: 'Feel-good',
    scary: 'Scary',
};

const DAYS = [
    ['mon', 'Monday'],
    ['tue', 'Tuesday'],
    ['wed', 'Wednesday'],
    ['thu', 'Thursday'],
    ['fri', 'Friday'],
    ['sat', 'Saturday'],
    ['sun', 'Sunday'],
];

const STATUSES = { queued: 'Want to watch', watching: 'Watching', watched: 'Watched' };
const NEXT_STATUS = { queued: 'watching', watching: 'watched', watched: 'queued' };

// JS getDay() is Sunday-first
const TODAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];

const EMPTY_FORM = { name: '', kind: 'show', service: 'netflix', vibe: 'comedy', day: '', notes: '' };

function readPasscode() {
    try {
        return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
        return '';
    }
}

function writePasscode(value) {
    try {
        if (value) localStorage.setItem(STORAGE_KEY, value);
        else localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Private mode etc.; they'll just re-enter it next visit
    }
}

export default function Watch() {
    const [passcode, setPasscode] = useState(readPasscode);
    const [passInput, setPassInput] = useState('');
    const [titles, setTitles] = useState(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    const [service, setService] = useState('all');
    const [hideScary, setHideScary] = useState(false);
    const [hideWatched, setHideWatched] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [pick, setPick] = useState(null);

    // Keep this page out of search results
    useEffect(() => {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
        return () => document.head.removeChild(meta);
    }, []);

    const request = useCallback(async (path, options = {}) => {
        const res = await fetch(API + path, {
            ...options,
            headers: { 'Content-Type': 'application/json', 'X-Watchlist-Key': passcode, ...options.headers },
        });
        if (res.status === 403) {
            writePasscode('');
            setPasscode('');
            throw new Error('That passcode didn’t work.');
        }
        if (!res.ok) throw new Error('Something went wrong talking to the server.');
        return res.status === 204 ? null : res.json();
    }, [passcode]);

    useEffect(() => {
        if (!passcode) return;
        request('')
            .then(data => {
                writePasscode(passcode);
                setTitles(data);
                setError('');
            })
            .catch(err => setError(err.message));
    }, [passcode, request, attempt]);

    const update = async (title, changes) => {
        const before = titles;
        setTitles(ts => ts.map(t => (t.id === title.id ? { ...t, ...changes } : t)));
        try {
            await request(String(title.id), { method: 'PATCH', body: JSON.stringify(changes) });
        } catch (err) {
            setTitles(before);
            setError(err.message);
        }
    };

    const remove = async title => {
        if (!window.confirm(`Remove "${title.name}"?`)) return;
        const before = titles;
        setTitles(ts => ts.filter(t => t.id !== title.id));
        try {
            await request(String(title.id), { method: 'DELETE' });
        } catch (err) {
            setTitles(before);
            setError(err.message);
        }
    };

    const add = async e => {
        e.preventDefault();
        if (!form.name.trim()) return;
        try {
            const created = await request('', {
                method: 'POST',
                body: JSON.stringify({ ...form, name: form.name.trim() }),
            });
            setTitles(ts => [...ts, created]);
            setForm(EMPTY_FORM);
            setShowForm(false);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    };

    const visible = useMemo(() => (titles || []).filter(t =>
        (service === 'all' || t.service === service) &&
        !(hideScary && t.vibe === 'scary') &&
        !(hideWatched && t.status === 'watched')
    ), [titles, service, hideScary, hideWatched]);

    const pickForTonight = () => {
        const pool = visible.filter(t => t.status !== 'watched' && t.vibe !== 'scary');
        const tonight = pool.filter(t => t.day === TODAY);
        const choices = tonight.length ? tonight : pool;
        setPick(choices.length ? choices[Math.floor(Math.random() * choices.length)] : false);
    };

    if (!passcode || (error && !titles)) {
        return (
            <div className='watchWrapper'>
                <form
                    className='watchGate'
                    onSubmit={e => {
                        e.preventDefault();
                        setError('');
                        setPasscode(passInput.trim());
                        setAttempt(a => a + 1);
                    }}
                >
                    <h1>Couch Schedule</h1>
                    <p>Our shows and movies for the week. Enter the household passcode.</p>
                    <input
                        type='password'
                        value={passInput}
                        onChange={e => setPassInput(e.target.value)}
                        placeholder='Passcode'
                        autoFocus
                    />
                    <button className='watchButton' type='submit'>Open</button>
                    {error && <p className='watchError'>{error}</p>}
                </form>
            </div>
        );
    }

    if (!titles) {
        return <div className='watchWrapper'><p className='watchMuted'>Loading…</p></div>;
    }

    const card = t => (
        <div key={t.id} className={`watchCard ${t.status === 'watched' ? 'isWatched' : ''}`}>
            <div className='watchCardTop'>
                <span className={`watchService service-${t.service}`}>{SERVICES[t.service]}</span>
                <span className='watchKind'>{t.kind === 'movie' ? 'Movie' : 'Show'}</span>
                <button className='watchRemove' onClick={() => remove(t)} aria-label={`Remove ${t.name}`}>×</button>
            </div>
            <h5>{t.name}</h5>
            {t.notes && <p className='watchNotes'>{t.notes}</p>}
            <div className='watchCardBottom'>
                <span className={`watchVibe vibe-${t.vibe}`}>{VIBES[t.vibe]}</span>
            </div>
            <div className='watchCardControls'>
                <button
                    className={`watchStatus status-${t.status}`}
                    onClick={() => update(t, { status: NEXT_STATUS[t.status] })}
                    title='Click to change'
                >
                    {STATUSES[t.status]}
                </button>
                <select
                    value={t.day}
                    onChange={e => update(t, { day: e.target.value })}
                    aria-label={`Day for ${t.name}`}
                >
                    <option value=''>Up next</option>
                    {DAYS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
            </div>
        </div>
    );

    const backlog = visible.filter(t => !t.day);

    return (
        <div className='watchWrapper'>
            <div className='watchContainer'>
                <div className='watchHeader'>
                    <div>
                        <h1>Couch Schedule</h1>
                        <p>What we're watching this week across Apple TV, Disney+, Netflix, Peacock and Paramount+.</p>
                    </div>
                    <div className='watchHeaderActions'>
                        <button className='watchButton' onClick={pickForTonight}>Pick for tonight</button>
                        <button className='watchButton secondary' onClick={() => setShowForm(s => !s)}>
                            {showForm ? 'Cancel' : '+ Add'}
                        </button>
                    </div>
                </div>

                {error && <p className='watchError'>{error}</p>}

                {pick !== null && (
                    <div className='watchPick'>
                        {pick ? (
                            <>
                                <p>
                                    Tonight: <strong>{pick.name}</strong> on {SERVICES[pick.service]}
                                    {pick.notes && <span className='watchMuted'> · {pick.notes}</span>}
                                </p>
                                <div className='watchPickActions'>
                                    {pick.day !== TODAY && (
                                        <button className='watchButton' onClick={() => { update(pick, { day: TODAY }); setPick(null); }}>
                                            Put it on tonight
                                        </button>
                                    )}
                                    <button className='watchButton secondary' onClick={pickForTonight}>Another</button>
                                    <button className='watchButton secondary' onClick={() => setPick(null)}>Close</button>
                                </div>
                            </>
                        ) : (
                            <p>Nothing to pick from with these filters.</p>
                        )}
                    </div>
                )}

                {showForm && (
                    <form className='watchForm' onSubmit={add}>
                        <label className='wide'>
                            Title
                            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
                        </label>
                        <label>
                            Type
                            <select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
                                <option value='show'>TV show</option>
                                <option value='movie'>Movie</option>
                            </select>
                        </label>
                        <label>
                            Service
                            <select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
                                {Object.entries(SERVICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </label>
                        <label>
                            Vibe
                            <select value={form.vibe} onChange={e => setForm({ ...form, vibe: e.target.value })}>
                                {Object.entries(VIBES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </label>
                        <label>
                            Day
                            <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>
                                <option value=''>Up next</option>
                                {DAYS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </label>
                        <label className='wide'>
                            Notes
                            <input value={form.notes} maxLength={300} onChange={e => setForm({ ...form, notes: e.target.value })} />
                        </label>
                        <button className='watchButton' type='submit'>Add it</button>
                    </form>
                )}

                <div className='watchFilters'>
                    {['all', ...Object.keys(SERVICES)].map(key => (
                        <button
                            key={key}
                            className={`watchChip ${service === key ? 'active' : ''}`}
                            onClick={() => setService(key)}
                        >
                            {key === 'all' ? 'All' : SERVICES[key]}
                        </button>
                    ))}
                    <label className='watchToggle'>
                        <input type='checkbox' checked={hideScary} onChange={e => setHideScary(e.target.checked)} />
                        Hide scary
                    </label>
                    <label className='watchToggle'>
                        <input type='checkbox' checked={hideWatched} onChange={e => setHideWatched(e.target.checked)} />
                        Hide watched
                    </label>
                </div>

                <div className='watchWeek'>
                    {DAYS.map(([key, label]) => {
                        const items = visible.filter(t => t.day === key);
                        return (
                            <section key={key} className={`watchDay ${key === TODAY ? 'isToday' : ''}`}>
                                <h4>
                                    {label}
                                    {key === TODAY && <span className='watchTonight'>Tonight</span>}
                                </h4>
                                {items.length ? items.map(card) : <p className='watchMuted'>Nothing planned</p>}
                            </section>
                        );
                    })}
                </div>

                <section className='watchBacklog'>
                    <h4>Up next <span className='watchMuted'>({backlog.length})</span></h4>
                    <p className='watchMuted'>Ideas that aren't on a night yet. Pick a day on a card to schedule it.</p>
                    <div className='watchBacklogGrid'>
                        {backlog.map(card)}
                    </div>
                </section>

                <button
                    className='watchSignOut'
                    onClick={() => { writePasscode(''); setPasscode(''); setTitles(null); }}
                >
                    Lock this device
                </button>
            </div>
        </div>
    );
}
