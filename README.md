# NairoPath

NairoPath is a privacy-first, offline-capable accessibility routing prototype for Nairobi. The bundled graph is an illustrative sample, not a live navigation service or certified accessibility dataset.

## Features

- Profile-aware local route planning (wheelchair, low vision, low sensory, and low stamina).
- Interactive bilingual express cards with large-display and optional speech support.
- Local hazard reports with remove and JSON export actions.
- Route sharing and GeoJSON export.
- Solar/dark themes, enlarged text, responsive layout, and keyboard-accessible controls.
- Offline asset caching through a service worker.

## Run locally

Serve the repository over HTTP because ES modules and service workers do not work reliably from `file://`:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>. Hazard reports and preferences are stored in browser local storage on the current device.

## Publish with GitHub Pages

1. Open **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Choose `main` and `/ (root)`, then save.

## Important safety note

Route information and accessibility attributes in the bundled graph are sample data and may be incomplete, inaccurate, or out of date. Always verify conditions, crossings, vehicle accessibility, and temporary hazards in person.
