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

export async function searchImages(query, page = 1) {
  const params = new URLSearchParams({
    q: query,
    media_type: 'image',
    page_size: '24',
    page: String(page),
  });
  const res = await fetch(`${IMAGE_LIBRARY}?${params}`);
  if (!res.ok) throw new Error(`Image search failed (${res.status})`);
  const json = await res.json();
  const items = (json.collection?.items ?? [])
    .map(normalizeItem)
    .filter((item) => item.thumbnail);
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
    thumbnail,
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
  { name: 'Mars Rovers', query: 'Perseverance rover Mars', blurb: 'Perseverance, Curiosity, and the machines driving on Mars.' },
  { name: 'Apollo', query: 'Apollo 11 Moon landing', blurb: 'The missions that put boots on the Moon.' },
  { name: 'Artemis', query: 'Artemis Moon mission', blurb: 'NASA\u2019s return to the Moon.' },
  { name: 'Hubble', query: 'Hubble Space Telescope nebula', blurb: 'Deep-space imagery from Hubble.' },
  { name: 'James Webb', query: 'James Webb Space Telescope', blurb: 'The newest eye on the early universe.' },
  { name: 'Earth & ISS', query: 'International Space Station Earth', blurb: 'Our planet from orbit.' },
];
