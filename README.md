# Travel Journal

A static site (GitHub Pages) for mapping your travels. Firebase handles login + data, Cloudflare R2 stores photos.

## 1. Firebase (login + database)
1. https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Sign-in method** → enable **Email/Password**.
3. **Authentication → Settings → Authorized domains** → add `YOUR-USERNAME.github.io`.
4. **Build → Firestore Database** → Create database (production mode).
5. Firestore **Rules** tab → paste the contents of `firestore.rules` → Publish.
6. **Project settings → Your apps → Web (`</>`)** → register an app → copy the config into `config.js`.

## 2. Cloudflare R2 (photos)
Browsers can't safely hold R2 secrets, so a tiny Worker sits in front of the bucket. It checks the user's Firebase login before accepting an upload.
1. Cloudflare dashboard → **R2** → create a bucket, e.g. `travel-journal-photos`.
2. Edit `worker/wrangler.toml`: bucket name, `FIREBASE_API_KEY`, `ALLOWED_ORIGIN` (your GitHub Pages origin, no path).
3. Deploy:
   ```
   cd worker
   npm i -g wrangler
   wrangler login
   wrangler deploy
   ```
4. Copy the Worker URL it prints into `UPLOAD_WORKER_URL` in `config.js`.

## 3. Deploy to GitHub Pages
1. Push these files (`index.html`, `config.js`, etc.) to a GitHub repo.
2. **Settings → Pages** → Source: *Deploy from a branch* → `main` / root.
3. Open `https://YOUR-USERNAME.github.io/REPO/`.

(The Firebase web config is safe to be public; security comes from the Firestore rules and the Worker.)

## Using it
- Sign up, then set your **Home** location – that's where the journey starts.
- **Add trip**: pick transport, search a place (or click the map), add photos and a description.
- Each trip is joined to the previous one with a line and a transport icon.
- **Share** copies a read-only link (`?j=...`). Anyone with it can view but not edit. The link id is random and unguessable; keep it private if you want a private journey.
- Deleting a trip doesn't delete its photos from R2 (cheap, but you can clear them in the dashboard).
