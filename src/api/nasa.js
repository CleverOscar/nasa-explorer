// All NASA endpoints live in this one file. If NASA moves an API again,
// this is the only place that needs to change. (Verified Dec 28, 2026.)

const IMAGE_LIBRARY = 'https://images-api.nasa.gov/search';
const APOD = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic/';

export async function fetchApod() {
  const res = await fetch(`${APOD}?per_page=1`);
  if (!res.ok) throw new Error(`APOD request failed (${res.status})`);
  const [item] = await res.json();
  return item;
}

// Recent APOD entries for date browsing (newest first).
export async function fetchRecentApods(count = 30) {
  const res = await fetch(`${APOD}?per_page=${count}`);
  if (!res.ok) throw new Error(`APOD request failed (${res.status})`);
  return res.json();
}

// EPIC full-disc Earth imagery from DSCOVR. DEMO_KEY is rate-limited
// (30/hour per IP); swap in a free personal key from api.nasa.gov for production.
export async function fetchEpic() {
  const res = await fetch('https://api.nasa.gov/EPIC/api/natural?api_key=DEMO_KEY');
  if (!res.ok) throw new Error(`EPIC request failed (${res.status})`);
  const items = await res.json();
  return items.map((item) => {
    const [datePart] = item.date.split(' ');
    const [year, month, day] = datePart.split('-');
    const base = `https://epic.gsfc.nasa.gov/archive/natural/${year}/${month}/${day}`;
    return {
      id: item.identifier,
      caption: item.caption,
      date: item.date,
      lat: item.centroid_coordinates?.lat,
      lon: item.centroid_coordinates?.lon,
      thumb: `${base}/thumbs/${item.image}.jpg`,
      full: `${base}/png/${item.image}.png`,
    };
  });
}

const searchCache = new Map();

export async function searchImages(query, filters = {}, page = 1, signal) {
  const cacheKey = JSON.stringify([query, filters, page]);
  if (searchCache.has(cacheKey)) return searchCache.get(cacheKey);
  const params = new URLSearchParams({
    q: query,
    media_type: filters.mediaType || 'image',
    page_size: '48',
    page: String(page),
  });
  if (filters.yearStart) params.set('year_start', filters.yearStart);
  if (filters.yearEnd) params.set('year_end', filters.yearEnd);
  if (filters.center) params.set('center', filters.center);
  if (filters.keywords) params.set('keywords', filters.keywords);
  const res = await fetch(`${IMAGE_LIBRARY}?${params}`, { signal });
  if (!res.ok) throw new Error(`Image search failed (${res.status})`);
  const json = await res.json();
  let items = (json.collection?.items ?? [])
    .map(normalizeItem)
    .filter((item) => item.thumbnail);
  // The API filters by year only, so an exact date is applied client-side.
  if (filters.exactDate) items = items.filter((item) => item.date === filters.exactDate);
  if (filters.photosOnly) {
    const articleWords = /briefing|press|conference|poster|illustration|artist|concept|infographic|diagram|separation|eruption|smoke plume/i;
    items = items.filter((item) => !articleWords.test(item.title));
  }
  // NASA returns near-identical entries; keep the first of each title+date.
  const seen = new Set();
  items = items.filter((item) => {
    const key = `${item.title.toLowerCase()}|${item.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return {
    items,
    totalHits: json.collection?.metadata?.total_hits ?? items.length,
  };
}

function normalizeItem(raw) {
  const data = raw.data?.[0] ?? {};
  const thumbnail = raw.links?.find((link) => link.rel === 'preview')?.href
    ?? raw.links?.[0]?.href
    ?? null;
  return {
    id: data.nasa_id ?? raw.href,
    title: data.title ?? 'Untitled',
    description: stripHtml(data.description ?? ''),
    date: data.date_created ? data.date_created.slice(0, 10) : '',
    center: data.center ?? '',
    keywords: data.keywords ?? [],
    thumbnail: thumbnail ? thumbnail.replace(/~(medium|large|orig)\./, '~small.') : thumbnail,
    srcSet: thumbnail ? ['small', 'medium', 'large'].map((size, i) => `${thumbnail.replace(/~(small|medium|large|orig)\./, `~${size}.`)} ${[400, 800, 1200][i]}w`).join(', ') : undefined,
    // NASA asset URLs follow a pattern: swap the thumbnail size suffix for orig.
    original: thumbnail ? thumbnail.replace(/~(thumb|small|medium|large)\./, '~orig.') : null,
  };
}

function stripHtml(html) {
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent ?? '').trim();
}

export const COLLECTIONS = [
  { name: 'Mars Rovers', query: 'Mars rover surface', filters: { center: 'JPL', yearStart: '2021', photosOnly: true }, blurb: 'Rovers on the Martian surface — JPL photos only, no articles.' },
  { name: 'Apollo', query: 'Apollo 11 Moon landing', blurb: 'The missions that put boots on the Moon.' },
  { name: 'Artemis', query: 'Artemis Moon mission', blurb: 'NASA\u2019s return to the Moon.' },
  { name: 'Hubble', query: 'Hubble Space Telescope nebula', blurb: 'Deep-space imagery from Hubble.' },
  { name: 'James Webb', query: 'James Webb Space Telescope', blurb: 'The newest eye on the early universe.' },
  { name: 'Earth & ISS', query: 'International Space Station Earth', blurb: 'Our planet from orbit.' },
];


export const EVENTS = [
  { name: 'Apollo 11 Moon Landing', date: '1969-07-20', blurb: 'First humans walk on the Moon.', query: 'Apollo 11 Moon landing', filters: { yearStart: '1969', yearEnd: '1969', photosOnly: true } },
  { name: 'Hubble Launch', date: '1990-04-24', blurb: 'The telescope that changed astronomy lifts off.', query: 'Hubble Space Telescope launch', filters: { yearStart: '1990', yearEnd: '1990', photosOnly: true } },
  { name: 'Curiosity Lands on Mars', date: '2012-08-06', blurb: 'Seven minutes of terror, then Gale Crater.', query: 'Curiosity rover Mars', filters: { center: 'JPL', yearStart: '2012', yearEnd: '2012', photosOnly: true } },
  { name: 'Parker Solar Probe Launch', date: '2018-08-12', blurb: 'The fastest human-made object heads for the Sun.', query: 'Parker Solar Probe launch', filters: { yearStart: '2018', yearEnd: '2018', photosOnly: true } },
  { name: 'Perseverance Lands on Mars', date: '2021-02-18', blurb: 'Jezero Crater touchdown, live cameras rolling.', query: 'Perseverance rover landing Mars', filters: { center: 'JPL', yearStart: '2021', yearEnd: '2021', photosOnly: true } },
  { name: 'JWST First Images', date: '2022-07-12', blurb: 'Webb reveals the deepest infrared view of the universe.', query: 'James Webb first images', filters: { yearStart: '2022', yearEnd: '2022', photosOnly: true } },
  { name: 'Artemis I Launch', date: '2022-11-16', blurb: 'Orion begins the return to the Moon.', query: 'Artemis I launch Orion', filters: { center: 'KSC', yearStart: '2022', yearEnd: '2022', photosOnly: true } },
  { name: 'Voyager Golden Record', date: '1977-09-05', blurb: 'A message from Earth leaves the solar system.', query: 'Voyager Golden Record', filters: { yearStart: '1977', yearEnd: '1977', photosOnly: true } },
];
