# MeetMates

Find your travel bro in every country of the world. This repository holds the **frontend** of MeetMates, built from the Figma prototype MeetNates-Narxoz (mobile and web, in EN, RU and KK). There is no backend yet: all data is mock data kept in the browser (`localStorage`).

## Layout of the repository

Two separate apps share one logic package:

```
apps/mobile      Mobile app (bottom tab bar, one screen at a time). Open on a phone or a narrow window.
apps/web         Desktop app (left rail, side panel over the map). Needs a window of 900 px or wider.
packages/core    Shared code: state and mock backend (store), EN, RU, KK dictionaries, data, helpers.
```

Each app has its own `index.html`, Vite config, layout, styles (`reset.css`, `tokens.css`, `base.css`) and tests, so they can be built and deployed on their own.

## Run

```bash
npm install
npm run dev:mobile   # http://localhost:5173
npm run dev:web      # http://localhost:5173 (stop the other one first or pass --port)
npm run build        # builds both apps into apps/*/dist
npm test             # behaviour tests for both apps
```

Node 20 or newer. The map loads tiles from CARTO and OpenStreetMap, so it needs internet access.

## What works

Both apps have the same features. They differ in layout: the mobile app uses a bottom tab bar and full-screen pages, the web app a left rail and a side panel over the map.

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

## Structure of an app

```
apps/<mobile|web>/src/
  components/    ui kit, navigation, map
  pages/         Auth, Discover (map, filters, booking), Social (chat, requests, calendar), Account
  styles/        reset.css, tokens.css (design tokens from Figma), base.css
packages/core/src/
  i18n/          EN, RU, KK dictionaries (RU and KK must have every EN key)
  data/          mock people and cities
  store.tsx      app state (reducer), toasts, demo timers
```

## Design tokens

`apps/*/src/styles/tokens.css` mirrors the Figma variable collections `Color`, `Spacing`, `Radius` and `Semantic`. Components use the CSS variables, not raw values.

## Photo packer, cursor, favicon

- Photo packer: open `#/photos` in either app (no login needed). Drop a ZIP or images, set category (avatar, profile photo, city, place, map background, other) and who or what is on the photo, use "Apply to selected" for batches. Names look like `{category}_{subject}_{nn}.{ext}` (for example `avatar_tatiana_01.jpg`). "Download renamed ZIP" gives the photos under the new names plus `manifest.csv` (new name, original name, category, subject, size). Folder names inside an uploaded ZIP are used as the first guess for the subject. Everything happens in the browser, nothing is uploaded anywhere.
- Custom cursor: lime arrow, purple ring over clickable elements, I-beam in text fields. Defined in `packages/core/src/styles/cursor.css`, switched off on touch screens.
- Favicon: `apps/*/public/favicon.svg` with PNG fallbacks (`favicon-32.png`, `apple-touch-icon.png`).
- Meeting review: stars, chips and a free-text comment (up to 300 characters). The comment is stored with the meeting and shown in the meeting list after rating.
- Scrolling: every page, sheet and chat scrolls vertically inside its own container, so nothing is cut off on short screens.

## Globes, phone frame, map tiles

- Login screen: 3D globe (globe.gl, three.js) with night texture, city pins and arcs between travellers and locals. Loaded on demand, so the first screens stay light. Language screen: light dotted globe (cobe), draggable. Both need WebGL and quietly disappear without it. Texture: `apps/*/public/globe/earth-night.jpg` (from the three-globe package).
- The mobile app stays phone-sized and centred on wide screens (under 500 px wide it fills the screen).
- Map tiles come from OpenStreetMap (the CARTO raster tiles now show an API-key watermark).

## GitHub Pages

Workflow `.github/workflows/pages.yml` builds both apps on every push to `main` and publishes them to `/mobile/` and `/web/` (with a small landing page at the root). One-time setup: repository Settings, Pages, Source: GitHub Actions. The photo packer is at `/web/#/photos` and `/mobile/#/photos`.

## MeetMates Pro (subscription and paywall)

Both apps have the same plans, taken from slide 6 of the final deck: Free and Pro at $12 a month. Payments are a demo: nothing is charged, and only the card brand and the last 4 digits are kept in the browser.

| | Free | Pro |
| --- | --- | --- |
| Meeting requests | 3 a month, then the paywall opens | Unlimited |
| Interest and age filters | Locked (PRO label, tap opens the paywall) | Open |
| Commission on confirmed meetings | 20% | 10% |
| Pro badge on the profile | No | Yes |

Screens and routes: `/pro` (paywall with Free against Pro and the reason it opened), `/checkout` (card, Apple Pay, Google Pay), `/subscribed` (success), `/subscription` (status, usage, payment method, receipts, cancel or resume, demo controls). Entry points: Profile, the booking form after the 3rd request, and the locked filters.

For presenting: card `4242 4242 4242 4242` succeeds (the "Use demo card" link fills it), `4000 0000 0000 0002` is declined. On the Subscription screen, "Switch back to Free" and "Reset free requests" let you show every flow again without clearing the browser. Cancelling keeps Pro until the renewal date, and the saved plan is checked again when the app opens (a cancelled plan ends, an active one renews).

The plan logic lives in `packages/core/src/subscription.ts` and the store, the screens in `apps/*/src/pages/Pro.tsx`, the styles in `packages/core/src/styles/pro.css` (web panel overrides in `apps/web/src/styles/pro-web.css`).

## Known limits

- Avatars are generated initials. The photos from the Figma file are not included.
- The globe from the design is a normal Leaflet map.
- Kazakh texts were written without a native speaker and need review.
- The terms and privacy text is a draft for the course project.
- No real authentication, calls, push notifications or server. Phone and Apple or Google sign-in are demos.
