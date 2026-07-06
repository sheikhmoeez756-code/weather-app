# ⛅ Weather

A clean, responsive weather app that shows current conditions, an hourly strip,
and a 7-day forecast for any city in the world. Built with **React**,
**TypeScript**, and **Tailwind CSS**, powered by the free
[Open-Meteo](https://open-meteo.com/) API (no API key required).

**🌍 Live demo:** https://sheikhmoeez756-code.github.io/weather-app/

![Weather app screenshot](docs/screenshot.png)

## Features

- 🔍 **City search** with live autocomplete
- 📍 **Use my location** (geolocation) + **saved cities**
- 🌡️ Current temperature, "feels like", humidity, wind, pressure
- 🌫️ **Air quality (AQI)**, **UV index**, and **visibility**
- 🕒 **24-hour** hourly forecast — tap any day to see *its* hours
- 📅 **7-day** forecast with temperature-colored bars + a "now" marker
- 🌅 **Sunrise / sunset arc** with daylight length
- 🎬 Animated background that adapts to the weather and time of day
- 🕐 Live local-time clock for the searched city
- 📱 **Installable** (PWA) — add it to your phone's home screen
- 🔄 **°C / °F** toggle — your choice and last city are remembered

## Getting started

```bash
npm install     # install dependencies (first time only)
npm run dev     # start the dev server → http://localhost:5173
```

Then open the URL it prints in your browser.

## Other commands

```bash
npm run build     # type-check and build for production (output in dist/)
npm run preview   # preview the production build locally
npm run lint      # run ESLint
```

## Project structure

```
src/
├── components/     UI building blocks (SearchBar, CurrentWeather, …)
├── hooks/          useWeather — data fetching + state
├── lib/            api (Open-Meteo), formatting, weather-code mapping
├── types/          shared TypeScript types
├── App.tsx         top-level layout and state
└── main.tsx        entry point
```

## Tech stack

| Tool | Role |
| --- | --- |
| [React](https://react.dev) | UI framework |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Vite](https://vite.dev) | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [Open-Meteo](https://open-meteo.com) | Weather & geocoding data |

## Deploying

The production build in `dist/` is fully static, so it deploys anywhere —
GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc. Run `npm run build`
and publish the `dist/` folder.

## License

MIT
