(function (window) {
  "use strict";

  var DASHBOARD_URL = "https://yash6004.github.io/Embedded-vanila/";

  // Single source of truth for all embed URLs, dimensions, and display metadata.
  // Update values here; index.html, styles.css, app.js, and embed.js all read from this config.
  window.EMBED_CONFIG = Object.freeze({
    dashboardUrl: DASHBOARD_URL,
    partnerEndpoint: DASHBOARD_URL,
    tokenMethod: "POST",
    frontendUrl: DASHBOARD_URL,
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

  // Redirect root GitHub Pages host to the dashboard page when served at /
  if (
    window.location.origin === "https://yash6004.github.io" &&
    (window.location.pathname === "/" || window.location.pathname === "/index.html")
  ) {
    window.location.replace(DASHBOARD_URL);
  }
})(window);
