# Medical Survey React Project

A complete Vite + React version of the Medical Survey dashboard.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Build

```bash
npm run build
```

## Project Structure

- `index.html` - required Vite entry file that mounts React.
- `src/main.jsx` - React bootstrap.
- `src/App.jsx` - App routing and shared layout.
- `src/pages/` - JSX page components for each route.
- `src/background/` - page background images imported by Vite.
- `src/components/Dashboard.jsx` - Survey form, ratios, chart view, JSON export, and reset flow.
- `src/components/VirusBackground.jsx` - Animated Three.js medical background.
- `src/hooks/usePageEffects.js` - scroll, reveal, hover, and pointer effects.
- `src/styles.css` - Tailwind CSS entry file plus app-specific component/effect styles.

The old standalone HTML pages were removed. Navigation now happens through React hash routes such as `#/about`, `#/members`, and `#/contact`.
