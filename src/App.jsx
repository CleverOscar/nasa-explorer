import { useEffect, useRef, useState } from 'react';
import { COLLECTIONS, EVENTS, fetchApod, fetchEpic, fetchRecentApods, searchImages } from './api/nasa.js';

export default function App() {
  const [apod, setApod] = useState(null);
  const [apodError, setApodError] = useState('');
  const [query, setQuery] = useState('Mars rover surface');
  const [input, setInput] = useState('');
  const [results, setResults] = useState([]);
  const [totalHits, setTotalHits] = useState(0);
  const [status, setStatus] = useState('loading');
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ center: 'JPL', yearStart: '2021', photosOnly: true });
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nasa-explorer-favorites') ?? '[]'); } catch { return []; }
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [recentApods, setRecentApods] = useState([]);
  const [epic, setEpic] = useState([]);
  const [epicError, setEpicError] = useState('');
  const searchAbort = useRef(null);

  useEffect(() => {
    fetchApod().then(setApod).catch((err) => setApodError(err.message));
    fetchRecentApods(30).then(setRecentApods).catch(() => {});
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 800));
    idle(() => fetchEpic().then(setEpic).catch((err) => setEpicError(err.message)));
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) setQuery(params.get('q'));
  }, []);

  useEffect(() => {
    localStorage.setItem('nasa-explorer-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('q', query);
    window.history.replaceState(null, '', url);
    setPage(1);
  }, [query, filters]);

  useEffect(() => {
    function onKey(event) { if (event.key === 'Escape') setSelected(null); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function toggleFavorite(item) {
    setFavorites((prev) => prev.some((fav) => fav.id === item.id)
      ? prev.filter((fav) => fav.id !== item.id)
      : [...prev, item]);
  }

  async function loadMore() {
    setLoadingMore(true);
    try {
      const next = page + 1;
      const { items } = await searchImages(query, filters, next);
      setResults((prev) => {
        const ids = new Set(prev.map((item) => item.id));
        return [...prev, ...items.filter((item) => !ids.has(item.id))];
      });
      setPage(next);
    } catch { /* keep current results */ }
    setLoadingMore(false);
  }

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    searchAbort.current?.abort();
    const controller = new AbortController();
    searchAbort.current = controller;
    searchImages(query, filters, 1, controller.signal)
      .then(({ items, totalHits: total }) => {
        if (cancelled) return;
        setResults(items);
        setTotalHits(total);
        setStatus(items.length ? 'ready' : 'empty');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => { cancelled = true; };
  }, [query, filters]);

  function onSearch(event) {
    event.preventDefault();
    if (input.trim()) setQuery(input.trim());
  }

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-clip px-4 py-5 sm:px-6">
      <header className="flex items-center justify-between py-2 pb-5">
        <div className="text-xl font-black tracking-wide">NASA <span className="text-amber-300">Explorer</span></div>
        <a className="font-bold text-amber-300 no-underline hover:underline" href="https://github.com/CleverOscar/nasa-explorer" target="_blank" rel="noreferrer">GitHub</a>
      </header>

      <section className="grid min-w-0 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/80 shadow-2xl shadow-black/40 lg:grid-cols-[1.2fr_.8fr]">
        {apod ? (
          <>
            {apod.media_type === 'image' && apod.hdurl ? (
              <img className="block h-72 w-full object-cover sm:h-96 lg:h-full lg:min-h-[340px]" src={apod.hdurl} alt={apod.title} />
            ) : null}
            <div className="min-w-0 p-6 md:py-8 md:pr-8">
              <p className="text-xs font-extrabold uppercase tracking-[.12em] sm:tracking-[.18em] text-amber-300">Astronomy Picture of the Day · {apod.date}</p>
              <h1 className="my-2 text-4xl font-black leading-tight sm:text-5xl">{apod.title}</h1>
              <p className="leading-7 text-stone-300">{plainText(apod.explanation).slice(0, 420)}…</p>
              <a href={apod.permalink} target="_blank" rel="noreferrer" className="font-bold text-amber-300 hover:underline">Read the full story at NASA →</a>
              {recentApods.length > 1 && (
                <label className="mt-4 grid min-w-0 gap-1 text-xs font-bold uppercase tracking-wider text-stone-400">
                  Browse recent days
                  <select value={apod.date} onChange={(e) => { const found = recentApods.find((item) => item.date === e.target.value); if (found) setApod(found); }}
                    className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-base normal-case tracking-normal text-stone-100 outline-none focus:border-amber-300">
                    {recentApods.map((item) => <option key={item.date} value={item.date}>{item.date} — {item.title}</option>)}
                  </select>
                </label>
              )}
            </div>
          </>
        ) : (
          <div className="min-w-0 p-6 md:py-8 md:pr-8">
            <p className="text-xs font-extrabold uppercase tracking-[.12em] sm:tracking-[.18em] text-amber-300">NASA Explorer</p>
            <h1 className="my-2 text-4xl font-black leading-tight sm:text-5xl">{apodError ? 'Explore NASA imagery' : 'Loading today\u2019s picture…'}</h1>
            <p className="leading-7 text-stone-300">Search rovers, satellites, telescopes, and missions from NASA\u2019s public image library.</p>
          </div>
        )}
      </section>

      <section className="my-5 grid grid-cols-2 gap-3 lg:grid-cols-3" aria-label="Collections">
        {COLLECTIONS.map((collection) => (
          <button
            key={collection.name}
            className={`grid gap-1 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-300 ${query === collection.query ? 'border-amber-300 bg-amber-300/10' : 'border-slate-800 bg-slate-950/80'}`}
            onClick={() => { setQuery(collection.query); setFilters(collection.filters ?? {}); }}
          >
            <strong>{collection.name}</strong>
            <span className="text-sm leading-6 text-stone-400">{collection.blurb}</span>
          </button>
        ))}
      </section>

      <form className="my-4 flex flex-col gap-3 sm:flex-row" onSubmit={onSearch}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="flex-1 rounded-full border border-slate-700 bg-slate-950 px-5 py-3 text-base text-stone-100 outline-none placeholder:text-stone-500 focus:border-amber-300" placeholder="Search NASA imagery — try “nebula”, “Apollo 8”, “solar flare”…"
          aria-label="Search NASA imagery"
        />
        <button type="submit" className="rounded-full bg-amber-300 px-7 py-3 font-black text-slate-950 transition hover:bg-amber-200">Search</button>
      </form>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
        <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-stone-400">
          From year
          <input type="number" min="1950" max="2026" placeholder="Any" value={filters.yearStart ?? ''}
            onChange={(e) => setFilters({ ...filters, yearStart: e.target.value })}
            className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-base text-stone-100 outline-none focus:border-amber-300" />
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-stone-400">
          To year
          <input type="number" min="1950" max="2026" placeholder="Any" value={filters.yearEnd ?? ''}
            onChange={(e) => setFilters({ ...filters, yearEnd: e.target.value })}
            className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-base text-stone-100 outline-none focus:border-amber-300" />
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-stone-400">
          Exact date
          <input type="date" value={filters.exactDate ?? ''}
            onChange={(e) => setFilters({ ...filters, exactDate: e.target.value, yearStart: e.target.value ? e.target.value.slice(0, 4) : filters.yearStart, yearEnd: e.target.value ? e.target.value.slice(0, 4) : filters.yearEnd })}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-base text-stone-100 outline-none focus:border-amber-300" />
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-stone-400">
          NASA center
          <select value={filters.center ?? ''} onChange={(e) => setFilters({ ...filters, center: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-base text-stone-100 outline-none focus:border-amber-300">
            <option value="">All centers</option>
            <option value="JPL">JPL — rovers &amp; deep space</option>
            <option value="JSC">JSC — human spaceflight</option>
            <option value="KSC">KSC — launches</option>
            <option value="GSFC">GSFC — Hubble &amp; Earth</option>
            <option value="HQ">HQ — headquarters</option>
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-2 pb-2 font-bold text-stone-200">
          <input type="checkbox" checked={Boolean(filters.photosOnly)}
            onChange={(e) => setFilters({ ...filters, photosOnly: e.target.checked })}
            className="h-5 w-5 accent-amber-300" />
          Photos only — hide articles &amp; graphics
        </label>
        <button onClick={() => setFilters({})} className="pb-2 font-bold text-amber-300 hover:underline">Clear filters</button>
      </div>

      <p className="text-stone-400">
        {status === 'ready' && `${totalHits.toLocaleString()} results for “${query}”`}
        {status === 'loading' && `Searching for “${query}”…`}
        {status === 'empty' && `No images found for “${query}”. Try another term.`}
        {status === 'error' && 'NASA\u2019s image library did not answer. Check your connection and try again.'}
      </p>

      <main className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
        {status === 'loading' && Array.from({ length: 8 }).map((_, i) => <div key={i} className="min-h-[260px] animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70" />)}
        {results.map((item) => (
          <button key={item.id} className="group grid gap-2 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 pb-4 text-left transition hover:-translate-y-1 hover:border-amber-300" onClick={() => setSelected(item)}>
            <img src={item.thumbnail} srcSet={item.srcSet} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" alt={item.title} loading="lazy" decoding="async" className="block h-48 w-full bg-slate-900 object-cover transition duration-300 group-hover:scale-105" />
            <span className="line-clamp-2 px-4 font-extrabold leading-snug">{item.title}</span>
            <span className="px-4 text-sm text-stone-400">{item.date}{item.center ? ` · ${item.center}` : ''}</span>
          </button>
        ))}
      </main>

      {selected && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <article className="relative max-h-[92vh] w-full max-w-3xl overflow-auto rounded-3xl border border-slate-700 bg-slate-950 p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-amber-300 text-2xl font-black text-slate-950 hover:bg-amber-200" onClick={() => setSelected(null)} aria-label="Close">×</button>
            <img src={selected.original ?? selected.thumbnail} alt={selected.title} className="max-h-[58vh] w-full rounded-xl bg-black object-contain" />
            <h2 className="mt-4 text-2xl font-black">{selected.title}</h2>
            <p className="px-4 text-sm text-stone-400">{selected.date}{selected.center ? ` · ${selected.center}` : ''} · NASA ID {selected.id}</p>
            <p>{selected.description.slice(0, 900)}{selected.description.length > 900 ? '…' : ''}</p>
            <button onClick={() => toggleFavorite(selected)} className="mt-3 mr-4 rounded-full bg-amber-300 px-5 py-2 font-black text-slate-950 hover:bg-amber-200">
              {favorites.some((fav) => fav.id === selected.id) ? '★ Saved — tap to remove' : '☆ Save to favorites'}
            </button>
            {selected.original && (
              <a className="mt-3 inline-block font-extrabold text-amber-300 hover:underline" href={selected.original} target="_blank" rel="noreferrer">Open full-resolution image</a>
            )}
          </article>
        </div>
      )}

      {showFavorites && (
        <section className="pb-8">
          <h2 className="mb-3 text-2xl font-black">Your favorites</h2>
          {favorites.length === 0 ? <p className="text-stone-400">No favorites yet — open any photo and tap “Save to favorites.”</p> : (
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {favorites.map((item) => (
                <button key={item.id} className="group grid gap-2 overflow-hidden rounded-2xl border border-amber-300/50 bg-slate-950/80 pb-4 text-left transition hover:-translate-y-1" onClick={() => setSelected(item)}>
                  <img src={item.thumbnail} srcSet={item.srcSet} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" alt={item.title} loading="lazy" decoding="async" className="block h-48 w-full bg-slate-900 object-cover" />
                  <span className="line-clamp-2 px-4 font-extrabold leading-snug">{item.title}</span>
                  <span className="px-4 text-sm text-stone-400">{item.date}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {status === 'ready' && results.length < totalHits && (
        <div className="pb-10 text-center">
          <button onClick={loadMore} disabled={loadingMore} className="rounded-full bg-amber-300 px-8 py-3 font-black text-slate-950 transition hover:bg-amber-200 disabled:opacity-50">
            {loadingMore ? 'Loading…' : 'Load more photos'}
          </button>
        </div>
      )}

      <section className="pb-10">
        <h2 className="text-2xl font-black">Historic <span className="text-amber-300">Events</span></h2>
        <p className="text-stone-400">Milestones that changed spaceflight — tap one to see NASA's photos from that moment.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EVENTS.map((event) => (
            <button key={event.name} onClick={() => { setInput(event.query); setQuery(event.query); setFilters(event.filters); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-left transition hover:-translate-y-1 hover:border-amber-300">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">{event.date}</span>
              <span className="mt-1 block font-extrabold leading-snug">{event.name}</span>
              <span className="mt-1 block text-sm text-stone-400">{event.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="pb-10">
        <h2 className="text-2xl font-black">Earth from DSCOVR <span className="text-amber-300">(EPIC)</span></h2>
        <p className="text-stone-400">Full-disc Earth imagery from the EPIC camera, a million miles away.</p>
        {epicError && <p className="text-stone-400">EPIC is rate-limited right now — try again in a bit.</p>}
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
          {epic.map((item) => (
            <a key={item.id} href={item.full} target="_blank" rel="noreferrer" className="w-44 shrink-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 transition hover:border-amber-300">
              <img src={item.thumb} alt={item.caption} loading="lazy" decoding="async" className="block h-44 w-full object-cover" />
              <span className="block px-3 py-2 text-xs text-stone-400">{item.date}</span>
            </a>
          ))}
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-stone-500">
        Built by Oscar Pacheco Ortiz · Data from NASA public APIs · Not affiliated with NASA
      </footer>
    </div>
  );
}

function plainText(html = '') {
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent ?? '').replace(/^Explanation:\s*/, '').trim();
}
