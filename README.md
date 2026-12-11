# Standalone Vanilla HTML/CSS/JS Embed Demo (`demo-embedded-vanilla`)

Independent static HTML/CSS/JS site with **no React** and **no sign-in**. It embeds The Teacher App using the `<script>` tag and calls the Next.js backend over ngrok (`https://decidable-drainable-dancing.ngrok-free.dev/api/embed/partner-token`).

> **Why `./embed.js` is local:** On ngrok's free tier, cross-origin `<script src="https://...ngrok-free.dev/embed.js">` requests can receive ngrok's HTML warning interstitial instead of JavaScript. Hosting `embed.js` locally avoids that interstitial while `data-partner-endpoint` still calls the ngrok Next.js backend with `ngrok-skip-browser-warning: true`.

## Configuration (Single Source of Truth)

All URLs and embed settings live in [`config.js`](./config.js) (`window.EMBED_CONFIG`):

- `partnerEndpoint` — Backend token endpoint (e.g. `https://decidable-drainable-dancing.ngrok-free.dev/api/embed/partner-token`)
- `tokenMethod` — HTTP method used to fetch the partner token (`POST`)
- `frontendUrl` — Teacher App frontend origin (e.g. `https://bharticlone.dev.vinove.com` or `http://localhost:3000`)
- `path` — Initial Teacher App route inside the iframe (e.g. `/hi/`)
- `container`, `width`, `height`, `title`, `clientId`, `credentials`, `partnerProfile`, `partnerRole`

Updating `config.js` automatically updates the mounted embed, CSS container height (`--embed-height`), metadata cards, active `<script>` snippet, frame bar, footer, and Mermaid sequence diagram.

## Run

```bash
npm start
```

Opens at `http://127.0.0.1:5500`.
