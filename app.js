(function () {
  "use strict";

  var host = document.getElementById("teacher-app-frame");
  var statusEl = document.getElementById("vanilla-status-pill");
  var reloadBtn = document.getElementById("vanilla-reload-btn");
  var embedScript = document.querySelector('script[src$="embed.js"]');

  if (!host || !statusEl) return;

  function setStatus(label, state) {
    statusEl.textContent = label;
    statusEl.setAttribute("data-state", state);
  }

  function syncStatus() {
    var iframe = host.querySelector("iframe");
    if (iframe) {
      setStatus("iFrame Mounted via embed.js", "ready");
      return;
    }
    var text = host.textContent || "";
    if (text.indexOf("Embed Error:") !== -1) {
      setStatus("Embed Error", "error");
      return;
    }
    setStatus("Initializing <script>…", "loading");
  }

  var observer = new MutationObserver(syncStatus);
  observer.observe(host, { childList: true, subtree: true, characterData: true });
  syncStatus();

  if (reloadBtn && embedScript) {
    reloadBtn.addEventListener("click", function () {
      if (!window.TeacherAppEmbed || typeof window.TeacherAppEmbed.mount !== "function") {
        setStatus("embed.js not ready", "error");
        return;
      }
      var ds = embedScript.dataset || {};
      setStatus("Reloading via embed.js…", "loading");
      void window.TeacherAppEmbed.mount({
        _scriptEl: embedScript,
        container: ds.container || "#teacher-app-frame",
        frontendUrl: ds.frontendUrl || "https://bharticlone.dev.vinove.com",
        path: ds.path || "/hi/",
        partnerEndpoint:
          ds.partnerEndpoint ||
          "https://decidable-drainable-dancing.ngrok-free.dev/api/embed/partner-token",
        width: ds.width || "100%",
        height: ds.height || "72vh",
      });
    });
  }

  var diagramEl = document.getElementById("vanilla-mermaid-canvas");
  var sourceEl = document.getElementById("vanilla-mermaid-source");
  var diagramSource = [
    "sequenceDiagram",
    "  autonumber",
    "  participant Browser as Static HTML (demo-embedded-vanilla)",
    "  participant SDK as embed.js SDK",
    "  participant NextBE as Next.js BE (ngrok)",
    "  participant API as Integration API",
    "  participant Frame as Teacher App iFrame",
    "  Browser->>SDK: Load <script src='./embed.js'>",
    "  SDK->>NextBE: POST /api/embed/partner-token",
    "  NextBE->>API: POST /api/v1/integrations/embed/auto-login",
    "  API-->>NextBE: Return data.access_token",
    "  NextBE-->>SDK: Return access_token (secret stays server-side)",
    "  SDK->>Frame: Mount <iframe src='.../hi/?access_token=...'>",
  ].join("\n");

  if (sourceEl) {
    sourceEl.textContent = diagramSource;
  }

  if (diagramEl && window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
    void window.mermaid
      .render("vanilla-standalone-mermaid-svg", diagramSource)
      .then(function (result) {
        var doc = new DOMParser().parseFromString(result.svg, "image/svg+xml");
        var svgNode = doc.documentElement;
        if (svgNode && svgNode.nodeName.toLowerCase() === "svg") {
          diagramEl.replaceChildren(document.importNode(svgNode, true));
        }
      })
      .catch(function (err) {
        diagramEl.textContent = err && err.message ? err.message : "Could not render Mermaid diagram.";
      });
  }
})();
