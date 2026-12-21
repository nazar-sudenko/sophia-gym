# Sophi Gym

A small workout tracker for one person, made to install on an Android phone.

- Open the site in Chrome on the phone, then menu ⋮ → **Add to Home screen** (or **Install app**).
- Works offline once opened.
- All workouts are saved only on the phone (browser storage). Nothing is sent anywhere.
- Use **Progress → Save backup file** now and then; **Restore backup** loads it on a new phone.

Files: `index.html`, `app.css`, `app.js` (the app), `data.js` (exercise list and ready-made workouts), `sw.js` (offline), `manifest.webmanifest` + `icons/` (install).
No build step: any static host serves it as is.
