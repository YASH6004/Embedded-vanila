# Standalone Vanilla HTML/CSS/JS Embed Demo (`demo-embedded-vanilla`)

Independent static HTML/CSS/JS site with **no React** and **no sign-in**. It embeds The Teacher App using the `<script>` tag and calls the Next.js backend over ngrok (`https://decidable-drainable-dancing.ngrok-free.dev/api/embed/partner-token`).

> **Why `./embed.js` is local:** On ngrok's free tier, cross-origin `<script src="https://...ngrok-free.dev/embed.js">` requests can receive ngrok's HTML warning interstitial instead of JavaScript. Hosting `embed.js` locally avoids that interstitial while `data-partner-endpoint` still calls the ngrok Next.js backend with `ngrok-skip-browser-warning: true`.

## Configuration

Update `data-frontend-url` in `index.html` if your Teacher App frontend is hosted elsewhere (e.g., `https://bharticlone.dev.vinove.com` instead of `http://localhost:3000`).

## Run

```bash
npm start
```

Opens at `http://127.0.0.1:5500`.
