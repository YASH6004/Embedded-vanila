# Standalone Vanilla HTML/CSS/JS Embed Demo (`demo-embedded-vanilla`)

Independent static HTML/CSS/JS site with **no React** and **no sign-in**. Hosted as the dashboard page at `https://yash6004.github.io/Embedded-vanila/` and configured via a single source of truth in [`config.js`](./config.js).

## Configuration (Single Source of Truth)

All URLs and embed settings live in [`config.js`](./config.js) (`window.EMBED_CONFIG`):

- `dashboardUrl` — Canonical dashboard URL (`https://yash6004.github.io/Embedded-vanila/`) used by portal navigation links and root redirect
- `partnerEndpoint` — Backend token endpoint (configured in `config.js`)
- `tokenMethod` — HTTP method used to fetch the partner token (`POST`)
- `frontendUrl` — Teacher App frontend origin (configured in `config.js`)
- `path` — Initial Teacher App route inside the iframe (e.g. `en/`)
- `container`, `width`, `height`, `title`, `clientId`, `credentials`, `partnerProfile`, `partnerRole`

Updating `config.js` automatically updates the mounted embed, CSS container height (`--embed-height`), metadata cards, active `<script>` snippet, frame bar, footer, and Mermaid sequence diagram.

## Run

```bash
npm start
```

Opens at `http://127.0.0.1:5500`.
