# NASA Explorer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-ffd24a?style=for-the-badge&logo=github&logoColor=111111)](https://cleveroscar.github.io/nasa-explorer/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=111111)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=for-the-badge&logo=vite&logoColor=ffffff)](https://vite.dev/)

Search and browse NASA imagery — Mars rovers, satellites, telescopes, Apollo, Artemis, and the Astronomy Picture of the Day — powered by NASA's free public APIs.

## Live Demo

**[Open NASA Explorer](https://cleveroscar.github.io/nasa-explorer/)**

## Features

- **Astronomy Picture of the Day** hero, fetched live from NASA
- **Image search** across the NASA Image and Video Library
- **Filters:** year range, exact date, NASA center (JPL/JSC/KSC/GSFC/HQ), and a photos-only toggle that hides articles, briefings, and graphics
- **Curated collections:** Mars Rovers, Apollo, Artemis, Hubble, James Webb, Earth & ISS
- **Detail view** with description, date, NASA center, NASA ID, and full-resolution link
- Loading skeletons, empty states, and error states
- Responsive dark space theme with gold accents, built with Tailwind CSS

## Tech Stack

| Layer | Technology | Notes |
| --- | --- | --- |
| UI library | React 19 | Component-based UI, hooks (`useState`, `useEffect`) for state and data fetching |
| Language | JavaScript (ES modules) + JSX | No TypeScript |
| Build tool / dev server | Vite 7 | `@vitejs/plugin-react` for JSX transform |
| Styling | **Tailwind CSS v4** | Utility-first classes in JSX for responsive, dynamic layout (breakpoints, hover states, transitions, backdrop blur). Loaded via CDN browser build; `src/index.css` only sets the page base/background |
| Data | NASA Image Library API, APOD API | REST + JSON, fetched client-side with the Fetch API |
| State | React local state | No Redux/Zustand; favorites (roadmap) will use `localStorage` |
| Routing | None (single view + modal) | Client-side view state only |
| Hosting | GitHub Pages | Static build published from the `gh-pages` branch |
| Version control | Git + GitHub | `main` = source, `gh-pages` = published build |
| Runtime note | React/ReactDOM loaded via CDN import map in production | Keeps the published bundle small; source code is standard React and runs locally with `npm run dev` |

**CSS answer:** styling is Tailwind CSS utility classes written directly in the JSX, with a small vanilla CSS base in `src/index.css` for the page background and font.

## Data Sources

All endpoints are centralized in `src/api/nasa.js`:

- NASA Image and Video Library — `https://images-api.nasa.gov/search` (no key required)
- Astronomy Picture of the Day — `https://science.nasa.gov/wp-json/wp/v2/apod-basic/`

> Note: NASA archived the legacy Mars Rover Photos API, so rover imagery is retrieved through Image Library search collections.

## Run Locally

```bash
git clone https://github.com/CleverOscar/nasa-explorer.git
cd nasa-explorer
npm install
npm run dev
```

## Roadmap

- [x] APOD date browsing (recent 30 days)
- [x] EPIC full-disc Earth viewer
- [x] Search filters (year range, exact date, NASA center, photos-only)
- [x] Load-more pagination with duplicate filtering
- [x] Favorites saved in the browser (localStorage)
- [x] Shareable search URLs (?q= parameter)

## Author

**Oscar Pacheco Ortiz** — [@CleverOscar](https://github.com/CleverOscar)

Data from NASA public APIs. Not affiliated with NASA.
