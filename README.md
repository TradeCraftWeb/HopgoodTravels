# Travel Journal

A static site (GitHub Pages) for mapping your travels. Firebase handles login + data, Cloudflare R2 stores photos.

## 1. Firebase (login + database)
1. https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Sign-in method** → enable **Email/Password**.
3. **Authentication → Settings → Authorized domains** → add `YOUR-USERNAME.github.io`.
4. **Build → Firestore Database** → Create database (production mode).
5. Firestore **Rules** tab → paste the contents of `firestore.rules` → Publish.
6. **Project settings → Your apps → Web (`</>`)** → register an app → copy the config into `config.js`.

## ADD Cloudflare CNAMES to Names.co.uk
## Custom Domain to GitHub
## GitHub A names to Cloudflare

## Ask VS Code to prevent Firebase API Key being exposed by using Cloudflare worker

## 2. Cloudflare R2 (photos)
Browsers can't safely hold R2 secrets, so a tiny Worker sits in front of the bucket. It checks the user's Firebase login before accepting an upload.
1. Cloudflare dashboard → **R2** → create a bucket, e.g. `travel-journal-photos`.
2. Edit `wrangler.toml` in the project root: bucket name, `FIREBASE_API_KEY`, `ALLOWED_ORIGIN` (your GitHub Pages origin, no path).
3. Deploy:
   From the project root (the folder containing `wrangler.toml` and `worker.js`), run:
   ```
   npm i -g wrangler
   wrangler login
   wrangler deploy
   ```
   `wrangler deploy` creates and deploys the Worker in your Cloudflare account; you do not need to create it separately or paste the config into the dashboard. Run it again whenever you change `worker.js` or `wrangler.toml`.
4. Copy the Worker URL it prints into `UPLOAD_WORKER_URL` in `config.js`.

## 3. Deploy to GitHub Pages
1. Push these files (`index.html`, `config.js`, etc.) to a GitHub repo.
2. **Settings → Pages** → Source: *Deploy from a branch* → `main` / root.
3. Open `https://YOUR-USERNAME.github.io/REPO/`.

(The Firebase web config is safe to be public; security comes from the Firestore rules and the Worker.)

## Using it
- Sign up, then set your **Home** location – that's where the journey starts. Home appears as location 0 on the map and needs only a departure date.
- **Add trip**: pick transport, search a place (or click the map), add travel dates, photos and a description. Give photos optional captions; only locations can select a cover image. Photos open in a carousel and full-screen viewer.
- Add countries as top-level stops and add places visited within a country as **Locations** from that country's details. Country names appear without a city name, and country stops display their flags in the itinerary. Drag the handles to reorder countries or locations.
- The map shows Home followed by locations in itinerary order, with travel connectors (including the selected arrival mode and optional travel time). The itinerary also shows date ranges and length of stay. A location's cover photo is used as its thumbnail when available.
- Drag the three-line handle beside a saved trip to change its order and update the route.
- **Share** copies a read-only link (`?j=...`). Anyone with it can view but not edit. The link id is random and unguessable; keep it private if you want a private journey.
- Deleting a trip doesn't delete its photos from R2 (cheap, but you can clear them in the dashboard).
