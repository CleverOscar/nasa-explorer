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
- **Curated collections:** Mars Rovers, Apollo, Artemis, Hubble, James Webb, Earth & ISS
- **Detail view** with description, date, NASA center, NASA ID, and full-resolution link
- Loading skeletons, empty states, and error states
- Responsive dark space theme with gold accents

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 7 |
| Data | NASA Image Library API, APOD API |
| Hosting | GitHub Pages |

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

- [ ] APOD date browsing
- [ ] EPIC full-disc Earth viewer
- [ ] Search filters (media type, year, NASA center) and pagination
- [ ] Favorites saved in the browser
- [ ] Shareable search URLs

## Author

**Oscar Pacheco Ortiz** — [@CleverOscar](https://github.com/CleverOscar)

Data from NASA public APIs. Not affiliated with NASA.
