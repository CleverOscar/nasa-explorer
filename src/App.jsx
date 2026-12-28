import { useEffect, useState } from 'react';
import { COLLECTIONS, fetchApod, searchImages } from './api/nasa.js';

export default function App() {
  const [apod, setApod] = useState(null);
  const [apodError, setApodError] = useState('');
  const [query, setQuery] = useState('Perseverance rover Mars');
  const [input, setInput] = useState('');
  const [results, setResults] = useState([]);
  const [totalHits, setTotalHits] = useState(0);
  const [status, setStatus] = useState('loading');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchApod().then(setApod).catch((err) => setApodError(err.message));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    searchImages(query)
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
  }, [query]);

  function onSearch(event) {
    event.preventDefault();
    if (input.trim()) setQuery(input.trim());
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">NASA <span>Explorer</span></div>
        <a className="repo-link" href="https://github.com/CleverOscar/nasa-explorer" target="_blank" rel="noreferrer">GitHub</a>
      </header>

      <section className="hero">
        {apod ? (
          <>
            {apod.media_type === 'image' && apod.hdurl ? (
              <img className="hero-img" src={apod.hdurl} alt={apod.title} />
            ) : null}
            <div className="hero-text">
              <p className="eyebrow">Astronomy Picture of the Day · {apod.date}</p>
              <h1>{apod.title}</h1>
              <p className="hero-explain">{plainText(apod.explanation).slice(0, 420)}…</p>
              <a href={apod.permalink} target="_blank" rel="noreferrer">Read the full story at NASA →</a>
            </div>
          </>
        ) : (
          <div className="hero-text">
            <p className="eyebrow">NASA Explorer</p>
            <h1>{apodError ? 'Explore NASA imagery' : 'Loading today\u2019s picture…'}</h1>
            <p className="hero-explain">Search rovers, satellites, telescopes, and missions from NASA\u2019s public image library.</p>
          </div>
        )}
      </section>

      <section className="collections" aria-label="Collections">
        {COLLECTIONS.map((collection) => (
          <button
            key={collection.name}
            className={`collection ${query === collection.query ? 'active' : ''}`}
            onClick={() => setQuery(collection.query)}
          >
            <strong>{collection.name}</strong>
            <span>{collection.blurb}</span>
          </button>
        ))}
      </section>

      <form className="search" onSubmit={onSearch}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search NASA imagery — try “nebula”, “Apollo 8”, “solar flare”…"
          aria-label="Search NASA imagery"
        />
        <button type="submit">Search</button>
      </form>

      <p className="result-meta">
        {status === 'ready' && `${totalHits.toLocaleString()} results for “${query}”`}
        {status === 'loading' && `Searching for “${query}”…`}
        {status === 'empty' && `No images found for “${query}”. Try another term.`}
        {status === 'error' && 'NASA\u2019s image library did not answer. Check your connection and try again.'}
      </p>

      <main className="grid">
        {status === 'loading' && Array.from({ length: 8 }).map((_, i) => <div key={i} className="card skeleton" />)}
        {results.map((item) => (
          <button key={item.id} className="card" onClick={() => setSelected(item)}>
            <img src={item.thumbnail} alt={item.title} loading="lazy" />
            <span className="card-title">{item.title}</span>
            <span className="card-meta">{item.date}{item.center ? ` · ${item.center}` : ''}</span>
          </button>
        ))}
      </main>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <article className="modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button>
            <img src={selected.original ?? selected.thumbnail} alt={selected.title} />
            <h2>{selected.title}</h2>
            <p className="card-meta">{selected.date}{selected.center ? ` · ${selected.center}` : ''} · NASA ID {selected.id}</p>
            <p>{selected.description.slice(0, 900)}{selected.description.length > 900 ? '…' : ''}</p>
            {selected.original && (
              <a className="download" href={selected.original} target="_blank" rel="noreferrer">Open full-resolution image</a>
            )}
          </article>
        </div>
      )}

      <footer>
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
