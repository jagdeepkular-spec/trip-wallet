# Trip Wallet

A personal travel companion that runs in the browser and installs like an app on a phone or computer: your next
flight or check-in as a headline, bookings as wallet passes, the itinerary with gaps flagged, a city guide with
weather for your dates, places to eat, emergency numbers and chemists, and a map with Google Maps and Uber links.

It is plain HTML, CSS and JavaScript. No build step and no server code.

## Two ways to run it

**1. Simple: no database (works straight away).** With `config.js` as it is, each person types in their own trips or
pastes a booking email, and everything stays in their own browser. Host the folder anywhere and share the link.

**2. Full: your own store, filled in from your emails by Claude.** Bookings live in one row of a database that only
you control. Claude reads your booking emails once a day and updates it, so the app fills itself in on every
device. This needs a free Supabase project, a host such as Netlify, and Claude with Gmail and Supabase connected.

## If you use Claude: what to tell it

Open this folder in Claude Code and say something like:

> Read README.md and the files in setup/. Set up Trip Wallet for me the full way: create the Supabase store, put
> its address and publishable key in config.js, host the app privately for me, then load my upcoming trips from
> my booking emails and set up the daily email check. Ask me before anything that costs money or is public.

## Full setup, step by step

1. **Create the store.** Make a new Supabase project (the free plan is enough). Run `setup/store.sql` in it.
   Optionally run `setup/eat-lists.sql` to load restaurant lists for Barcelona, Palma de Mallorca and Marseille.
2. **Point the app at it.** In `public/config.js`, replace the placeholder `url` with the project's address
   (`https://<project-ref>.supabase.co`) and `key` with its publishable (anon) key. Never put the service-role
   key or the database password in this file: the file is public to anyone who has the link.
3. **Host it.** Connect this private GitHub repository to a Netlify site. `netlify.toml` publishes only the `public`
   folder and sets a few response headers. There is no build command. The site must be served over https.
4. **Open the link and choose a passcode.** Do this before loading any bookings, because whoever opens the app first
   sets the passcode. The first time the app opens it asks for a new passcode (6 characters
   or more). Only a hash of it is stored. You need the passcode once on each new phone or computer. Eight wrong
   tries lock the store for 10 minutes. To change it later, set `passcode_hash` to null in the database and open
   the app again.
   In the app you can add, edit and delete trips and bookings; `travel_save` stores them after checking the passcode.
   If the bookings changed elsewhere since they were loaded, the save is refused and the newest ones are shown.
5. **Load your bookings.** Ask Claude to read your booking emails (and, where you are signed in, your airline,
   hotel and cruise accounts) and write your upcoming trips into the `data` column of the `travel_store` row
   `main`, using the DATA FORMAT section of `setup/daily-email-check.md`. Always copy `data` into `backup` first.
6. **Set up the daily check.** Create a Claude scheduled task from `setup/daily-email-check.md`, with the Gmail and
   Supabase connectors attached.

### Passcode or open link

The store starts in passcode mode, which is the safe choice. There is also an open mode
(`update public.travel_store set public_read = true where id = 'main';`) in which the app opens with no passcode.
In open mode anyone who has the link can read everything stored, booking references included, so only use it if
you understand that.

### What to keep out of the store

Whatever is in the store is shown in the app. Keep to first names, and leave out surnames, ticket numbers,
passport or ID numbers, payment details and prices. The daily-check instruction already says this.

## Things to know

- **Cities.** `guide.js` has hand-written "top 10" and "must do" lists for a few cities. Any other city works too
  when its stop carries `lat`, `lon` and `country`: popular places come from Wikidata, restaurants and chemists
  from OpenStreetMap, weather from Open-Meteo. Those automatic lists have no ratings.
- **Food rules.** `foodRules: true` in `config.js` hides steak, grill, burger and seafood places and beef, pork,
  lamb and shellfish dishes. It is off in this kit. The three-city eat lists were collected with those places
  left out.
- **Finished trips** are hidden from the app 7 days after they end (the `travel_visible` function).
- **Time zone.** `store.sql` uses India time in two places; change it if you live elsewhere.
- **Try it with made-up bookings:** add `?demo=1` to the address.
- **Saved on the device only:** restaurant picks (`tw_picks`), cities added in the guide (`tw_cities`), the last
  weather (`tw_wx`) and exchange rate (`tw_fx`), and, in the simple mode, the trips themselves (`tw_my`).
- **Rupees.** Restaurant prices get an estimate in Indian rupees (`loadFx` and `rupees` in `app.js`).

## Run it on your computer

    python3 -m http.server 8000 -d public

Then open http://localhost:8000.

## Files

| File (the app is in `public/`) | What it is |
|---|---|
| `index.html`, `app.css`, `app.js` | The app: flights, hotels, cruises and events |
| `config.js` | Your store's address and publishable key, or the placeholder for the simple mode |
| `food.js` | Restaurant lists for three cities, used until `travel_guide` has rows |
| `guide.js` | Written city guides and city coordinates |
| `sw.js`, `manifest.webmanifest`, `icon*` | Install and offline support |
| `netlify.toml` | Netlify settings: published folder and response headers |
| `setup/store.sql` | Creates the database tables and functions |
| `setup/eat-lists.sql` | Optional restaurant lists for three cities |
| `setup/daily-email-check.md` | The instruction for Claude's daily email check, and the data format |

## Public services the app calls from the browser

No keys are needed. Each has its own fair-use terms; check them before heavy use.

- Open-Meteo: weather and city search
- OpenStreetMap: map tiles, hotel address lookup (Nominatim), restaurants and chemists (Overpass)
- Wikidata: popular places for a city
- open.er-api.com: exchange rate
- Leaflet (from unpkg.com) and the Outfit font (Google Fonts)

OpenStreetMap refuses map tiles unless the request says which site it comes from, so `app.js` sends the site's
address with tile requests only; everything else is sent with no referrer.
