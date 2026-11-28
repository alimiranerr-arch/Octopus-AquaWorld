# OCTOPUS — AquaWorld

A browser-based Three.js aquarium and pet-collection game.

## Current features
- Animated underwater 3D aquarium with GLB sea-life models and procedural 3D fallbacks
- Click a fish, then move the mouse to guide it through the aquarium
- Pet collection, shop, feeding, growth progression, coins, gems and daily missions
- Firebase Authentication with email verification, using the HakoSupport Firebase project
- Private Firestore cloud saves and a live public-player directory
- Open another online player's aquarium and return to your own aquarium
- Technical error panel with a unique AquaWorld code, human-readable analysis, technical details and report submission to HakoSupport

## Online architecture
- Firebase Auth: account creation, sign-in and email verification
- Firestore `aquaPrivate/{uid}`: private game-state backup, readable/writable only by its owner
- Firestore `aquaPlayers/{uid}`: public player card and online presence; no wallet or private game-state fields
- HakoSupport callable function `submitAquaWorldError`: receives verified-player error reports and stores them in `aquaWorldReports`
- HakoSupport admin panel: lists AquaWorld error codes, diagnostics and stack traces

Online player discovery requires a verified account. Presence is considered active while the last heartbeat is recent.

## Error code groups
- `AQUA-0001`–`AQUA-0002`: game startup and WebGL
- `AQUA-0101`–`AQUA-0108`: authentication and account validation
- `AQUA-0201`–`AQUA-0205`: Firestore, cloud saves, player directory and aquarium visits
- `AQUA-0301`: network connectivity
- `AQUA-0401`: unexpected errors
- `AQUA-0501`: 3D model loading

Each report includes a plain-language explanation, diagnostic direction, technical error detail, URL, timestamp and (when available) stack trace.

## 3D model sources
Selected GLB models are served from Mint's free model library under CC0 1.0. The goldfish uses the animated Goldfish GLB by vinish.dev under CC BY 4.0; credit is required. Species without an external GLB use the in-code procedural 3D model.

## Run locally
Serve this directory with any static web server (for example `python -m http.server 8000`) and open `http://localhost:8000`.

## Deployment
Enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`.

Firebase Cloud Functions and Firestore rules are maintained in the HakoSupport repository. When backend code or rules change, deploy them to the `hakosupport-5cd3f` Firebase project with the Firebase CLI; GitHub Pages deployment alone does not deploy Firebase backend changes.

## Security notes
- Never store passwords or privileged secrets in client code.
- Private cloud saves are owner-only; public player cards contain only display information.
- Admin report access is enforced by HakoSupport Firestore rules and Firebase Authentication.
- Client-side game values are not a trusted source for competitive rankings or purchases; server validation is required before adding ranked or paid economy features.
