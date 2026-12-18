(function () {
  "use strict";

  var cfg = window.EMBED_CONFIG;
  var statusEl = document.getElementById("vanilla-status-pill");
  var reloadBtn = document.getElementById("vanilla-reload-btn");
  var embedScript =
    document.getElementById("teacher-app-embed-script") ||
    document.querySelector('script[src$="embed.js"]');
  var host =
    (cfg && cfg.container && document.querySelector(cfg.container)) ||
    document.querySelector('[data-config="embed-container"]');

  function setStatus(label, state) {
    if (!statusEl) return;
    statusEl.textContent = label;
    statusEl.setAttribute("data-state", state);
  }

  if (!cfg || !host || !statusEl) {
    setStatus("Missing EMBED_CONFIG", "error");
    return;
  }

  if (cfg.container && cfg.container.charAt(0) === "#" && cfg.container.length > 1) {
    host.id = cfg.container.slice(1);
  }

  if (cfg.height) {
    document.documentElement.style.setProperty("--embed-height", cfg.height);
  }

  function normalizePath(path) {
    if (!path) return "/";
    return path.charAt(0) === "/" ? path : "/" + path;
  }

  function buildIframeTarget(frontendUrl, path) {
    var base = (frontendUrl || "").replace(/\/+$/, "");
    return base + normalizePath(path);
  }

  function extractPathname(urlString) {
    try {
      return new URL(urlString, window.location.href).pathname;
    } catch {
      return urlString;
    }
  }

  function sanitizeMermaidText(value) {
    return String(value || "").replace(/[\r\n"'`<>]/g, "");
  }

  function setConfigText(key, value) {
    var nodes = document.querySelectorAll('[data-config="' + key + '"]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = value;
    }
  }

  var scriptSrc = (embedScript && embedScript.getAttribute("src")) || "./embed.js";
  var scriptName = scriptSrc.split("/").pop() || "embed.js";
  var method = (cfg.tokenMethod || "POST").toUpperCase();
  var langSelect = document.getElementById("vanilla-lang-select");
  var initialQueryLang = new URLSearchParams(window.location.search).get("lang");
  var currentPath =
    initialQueryLang === "hi"
      ? "/hi/"
      : initialQueryLang === "en"
        ? "/en/"
        : normalizePath(cfg.path);
  var endpointPath = extractPathname(cfg.partnerEndpoint);

  function resolveSafeUrl(urlString) {
    try {
      var parsed = new URL(urlString, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      // fall through
    }
    return "";
  }

  var dashboardUrl = resolveSafeUrl(cfg.dashboardUrl || cfg.partnerEndpoint);

  function syncPortalLinks() {
    if (!dashboardUrl) return;
    var links = document.querySelectorAll("[data-portal-link]");
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute("href", dashboardUrl);
    }
  }

  if (langSelect) {
    langSelect.value = currentPath === "/en/" ? "/en/" : "/hi/";
  }

  function buildScriptSnippet() {
    var lines = ["<script", '  src="' + scriptSrc + '"'];
    var attrPairs = [
      ["data-frontend-url", cfg.frontendUrl],
      ["data-path", currentPath],
      ["data-partner-endpoint", cfg.partnerEndpoint],
      ["data-container", cfg.container],
      ["data-width", cfg.width],
      ["data-height", cfg.height],
    ];
    if (method !== "POST") {
      attrPairs.push(["data-token-method", method]);
    }
    if (cfg.clientId) {
      attrPairs.push(["data-client-id", cfg.clientId]);
    }
    for (var i = 0; i < attrPairs.length; i++) {
      if (attrPairs[i][1]) {
        lines.push("  " + attrPairs[i][0] + '="' + attrPairs[i][1] + '"');
      }
    }
    lines.push("></script>");
    return lines.join("\n");
  }

  function syncScriptDataset() {
    if (!embedScript) return;
    var attrMap = {
      "data-frontend-url": cfg.frontendUrl,
      "data-path": currentPath,
      "data-partner-endpoint": cfg.partnerEndpoint,
      "data-token-method": method,
      "data-container": cfg.container,
      "data-width": cfg.width,
      "data-height": cfg.height,
      "data-title": cfg.title,
      "data-credentials": cfg.credentials,
      "data-client-id": cfg.clientId,
    };
    Object.keys(attrMap).forEach(function (attr) {
      if (attrMap[attr]) {
        embedScript.setAttribute(attr, attrMap[attr]);
      } else {
        embedScript.removeAttribute(attr);
      }
    });
  }

  function syncConfigToPage() {
    var iframeTarget = buildIframeTarget(cfg.frontendUrl, currentPath);
    setConfigText("backend-endpoint-card", method + " " + cfg.partnerEndpoint);
    setConfigText("iframe-target-card", iframeTarget);
    setConfigText("partner-profile-card", cfg.partnerProfile || "");
    setConfigText("partner-role-card", cfg.partnerRole || "");
    setConfigText(
      "frame-boundary-label",
      "<iframe> boundary (" + cfg.container + ") — mounted by " + scriptName
    );
    setConfigText("frame-backend-label", "BE: " + cfg.partnerEndpoint);
    setConfigText("footer-backend-label", "Backend: " + cfg.partnerEndpoint);
    setConfigText("script-snippet", buildScriptSnippet());
    syncPortalLinks();
  }

  syncConfigToPage();
  syncScriptDataset();

  function syncStatus() {
    var iframe = host.querySelector("iframe");
    if (iframe) {
      setStatus("iFrame Mounted via " + scriptName, "ready");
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

  function mountFromConfig(loadingLabel) {
    if (!window.TeacherAppEmbed || typeof window.TeacherAppEmbed.mount !== "function") {
      setStatus(scriptName + " not ready", "error");
      return;
    }
    setStatus(loadingLabel, "loading");
    void window.TeacherAppEmbed.mount({
      _scriptEl: embedScript,
      container: cfg.container,
      frontendUrl: cfg.frontendUrl,
      path: currentPath,
      partnerEndpoint: cfg.partnerEndpoint,
      tokenMethod: method,
      credentials: cfg.credentials,
      clientId: cfg.clientId,
      width: cfg.width,
      height: cfg.height,
      title: cfg.title,
    });
  }

  mountFromConfig("Initializing <script>…");

  if (reloadBtn) {
    reloadBtn.addEventListener("click", function () {
      mountFromConfig("Reloading via " + scriptName + "…");
    });
  }

  var diagramEl = document.getElementById("vanilla-mermaid-canvas");
  var sourceEl = document.getElementById("vanilla-mermaid-source");
  var safeScriptSrc = sanitizeMermaidText(scriptSrc);
  var safeMethod = sanitizeMermaidText(method);
  var safeEndpointPath = sanitizeMermaidText(endpointPath);
  var mermaidInitialized = false;

  function renderMermaid() {
    var safeIframePath = sanitizeMermaidText(currentPath);
    var diagramSource = [
      "sequenceDiagram",
      "  autonumber",
      "  participant Browser as Static HTML (demo-embedded-vanilla)",
      "  participant Config as config.js (SSOT)",
      "  participant SDK as " + sanitizeMermaidText(scriptName) + " SDK",
      "  participant NextBE as Next.js BE",
      "  participant API as Integration API",
      "  participant Frame as Teacher App iFrame",
      "  Browser->>Config: Load window.EMBED_CONFIG",
      "  Browser->>SDK: Mount " + safeScriptSrc + " with EMBED_CONFIG",
      "  SDK->>NextBE: " + safeMethod + " " + safeEndpointPath,
      "  NextBE->>API: POST /api/v1/integrations/embed/auto-login",
      "  API-->>NextBE: Return data.access_token",
      "  NextBE-->>SDK: Return access_token (secret stays server-side)",
      "  SDK->>Frame: Mount iframe ..." + safeIframePath + "?access_token=...",
    ].join("\n");

    if (sourceEl) {
      sourceEl.textContent = diagramSource;
    }

    if (diagramEl && window.mermaid) {
      if (!mermaidInitialized) {
        window.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
        mermaidInitialized = true;
      }
      void window.mermaid
        .render("vanilla-standalone-mermaid-svg-" + Date.now(), diagramSource)
        .then(function (result) {
          var doc = new DOMParser().parseFromString(result.svg, "image/svg+xml");
          var svgNode = doc.documentElement;
          if (svgNode && svgNode.nodeName.toLowerCase() === "svg") {
            diagramEl.replaceChildren(document.importNode(svgNode, true));
          }
        })
        .catch(function (err) {
          diagramEl.textContent =
            err && err.message ? err.message : "Could not render Mermaid diagram.";
        });
    }
  }

  renderMermaid();

  if (langSelect) {
    langSelect.addEventListener("change", function () {
      currentPath = langSelect.value === "/en/" ? "/en/" : "/hi/";
      syncConfigToPage();
      syncScriptDataset();
      renderMermaid();
      mountFromConfig("Switching language to " + currentPath + "…");
    });
  }
})();
