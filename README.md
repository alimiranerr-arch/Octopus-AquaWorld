# OCTOPUS — AquaWorld

A browser-based 3D aquarium and pet-collection game.

## Features
- Interactive Three.js aquarium with animated fish, corals and bubbles
- Pet collection, shop, feeding and growth progression
- Coins, gems, daily missions and responsive interface
- Local save support for the prototype

## Run locally
Serve this directory with any static web server (for example `python -m http.server 8000`) and open `http://localhost:8000`.

## Deployment
Enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`.

## Production roadmap
The current release is a front-end prototype. Online accounts, cross-device cloud saves, multiplayer and privileged administration require Firebase Authentication, Firestore, Cloud Functions and restrictive Firestore Security Rules. Admin privileges must be verified server-side (for example with Firebase custom claims); never trust a role stored in localStorage or expose admin secrets in client code.
