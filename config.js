(function (window) {
  "use strict";

  // Single source of truth for all embed URLs, dimensions, and display metadata.
  // Update values here; index.html, styles.css, app.js, and embed.js all read from this config.
  window.EMBED_CONFIG = Object.freeze({
    partnerEndpoint: "https://embedded-next-js-git-main-vinove.vercel.app/api/embed/partner-token",
    tokenMethod: "POST",
    frontendUrl: "https://bharticlone.dev.vinove.com",
    path: "en/",
    container: "#teacher-app-frame",
    width: "100%",
    height: "72vh",
    title: "The Teacher App",
    clientId: "",
    credentials: "same-origin",
    partnerProfile: "Demo Partner School",
    partnerRole: "Teacher role · Auto-login",
  });
})(window);
