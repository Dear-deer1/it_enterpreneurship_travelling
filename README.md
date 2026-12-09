# MeetMates

Find your travel bro in every country of the world. This repository holds the **frontend** of MeetMates, built from the Figma prototype MeetNates-Narxoz (mobile and web, in EN, RU and KK). There is no backend yet: all data is mock data kept in the browser (`localStorage`).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check and production build into dist/
npm test           # behaviour tests (Vitest and Testing Library)
```

Node 20 or newer. The map loads tiles from CARTO and OpenStreetMap, so it needs internet access.

## What works

One responsive app: below 900 px it is the mobile layout with a bottom tab bar, above it the web layout with a left rail and a side panel over the map.

| Area | Screens and actions |
| --- | --- |
| Start | Language choice (EN, RU, KK), login with validation, Apple and Google buttons (demo sign-in), forgot password, sign up |
| Onboarding | 7 steps: age (18+ check), name, photo upload, handle, role, interests, about me |
| Map | Traveling and Showing modes, city search with fly-to, filters (rating, interests, age, gender), person sheet with add friend, message, book, report, block |
| Booking | Date, time, format, duration, message. The other side answers after a few seconds (demo) |
| Messages | Conversation list with unread badges and search, plain chat (Mila, Kiryukha) |
| Requests | Incoming request cards. Accept opens a request chat with a meeting card, system message and quick replies. Decline marks the card |
| Calendar | Month grid, meetings per day, cancel, rate a finished meeting (stars and tags) |
| Profile | Stats, friends, notifications, edit profile, settings (language, switches, log out, delete account), help with FAQ and support form, terms |

Language and all state persist in `localStorage` under `meetmates.v1`.

## Structure

```
src/
  i18n/          EN, RU, KK dictionaries (RU and KK must have every EN key)
  data/          mock people and cities
  store.tsx      app state (reducer), toasts, demo timers
  components/    ui kit, navigation, map
  pages/         Auth, Discover (map, filters, booking), Social (chat, requests, calendar), Account
  styles/        tokens.css (design tokens from Figma) and base.css
```

## Design tokens

`src/styles/tokens.css` mirrors the Figma variable collections `Color`, `Spacing`, `Radius` and `Semantic`. Components use the CSS variables, not raw values.

## Known limits

- Avatars are generated initials. The photos from the Figma file are not included.
- The globe from the design is a normal Leaflet map.
- Kazakh texts were written without a native speaker and need review.
- The terms and privacy text is a draft for the course project.
- No real authentication, calls, push notifications or server. Phone and Apple or Google sign-in are demos.
