# Inhala — Live Air Quality

Inhala is a browser-based air-quality companion that helps you understand the air
around you and plan your day. It shows local AQI, pollutant levels, weather, and
hourly forecasts, with location detection or place search.

Use the app to:

- Compare nearby areas on the air-quality map and review trends from the last
  24 hours up to 30 days.
- Get activity guidance tailored to selected health profiles, estimate daily
  pollution exposure, and set AQI or spike alerts.
- Learn about common pollutants and what AQI levels mean.

Air-quality and weather readings are fetched from Open-Meteo. The app can use
device location, or estimate your area from your network if location access is
unavailable. It needs an internet connection; location access is optional.
Inhala provides general information, not medical advice.

## Run and build the app

Inhala is built with React, TypeScript, and Vite. It runs entirely in the browser
and has no server-side code.

These steps describe the standard project setup. If the project was changed, check the scripts in `package.json` and `apps/vite/package.json`, and the settings in `apps/vite/vite.config.ts`.

## Run it on your computer

You need Node.js 22 or later and the pnpm version in the `packageManager` field of `package.json`. `corepack enable` sets up that pnpm version. On Node.js 25 or later, run `npm install -g corepack` first.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm --filter @vibe/app-vite dev
```

Open the local address that the terminal shows.

## Build and host it

```sh
pnpm --filter @vibe/app-vite build:client
```

1. Upload the contents of `apps/vite/dist/` to a static web host.
2. Configure the host to send `index.html` for app routes, so that a page such as `/about` loads when a user reloads it.

The build expects the app at the root of a domain. To host it under a path such as `/shop/`, build it with `pnpm --filter @vibe/app-vite exec vite build --base /shop/`.

## Notes

- The app source is in `apps/vite/client/` (the routes are in `App.tsx`). Shared UI components are in `packages/ui/`.
- Files from remote URLs need an internet connection.
- All code runs in the browser, so do not put secret keys in it.
