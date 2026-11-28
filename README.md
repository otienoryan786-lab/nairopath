# NairoPath

NairoPath is a privacy-first, offline-capable accessibility routing prototype for Nairobi. It combines a weighted local graph with user profiles for wheelchairs, low vision, low-sensory travel, and low stamina.

## Core features

- Profile-aware Dijkstra routing
- Wheelchair barrier penalties and step-free filtering
- Low-vision tactile-routing preference
- Low-sensory noise and crowd weighting
- Low-stamina shaded/rest-seat preference
- Swahili and English express cards
- Web Speech and haptic alerts
- Local community hazard reporting
- JSON/GeoJSON export and native share support
- Solar, dark, and enlarged-text modes
- Keyboard and screen-reader-first interface
- Service-worker offline caching

## Run locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. Browsers require HTTP or localhost for service workers.

## Publish with GitHub Pages

1. Open **Settings → Pages**.
2. Set **Source** to **Deploy from a branch**.
3. Select `main` and `/ (root)`.
4. Save and open the published URL.

## Data and safety

The bundled graph is an illustrative local snapshot, not a certified navigation or transit source. Users should verify routes, crossings, vehicle accessibility, and temporary hazards in the real environment.

## Privacy

Hazards and display preferences remain in browser storage. The application has no account system, analytics, backend, or external runtime dependency.
