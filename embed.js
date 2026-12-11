(function (window, document) {
  "use strict";

  function findScriptTag() {
    if (document.currentScript) return document.currentScript;
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].getAttribute("src") || "";
      if (src.indexOf("embed.js") !== -1) return scripts[i];
    }
    return null;
  }

  function resolveContainer(scriptEl, selector) {
    if (selector) {
      var target = document.querySelector(selector);
      if (target) return target;
    }
    var wrapper = document.createElement("div");
    wrapper.className = "tta-embed-container";
    if (scriptEl && scriptEl.parentNode) {
      scriptEl.parentNode.insertBefore(wrapper, scriptEl.nextSibling);
    } else {
      document.body.appendChild(wrapper);
    }
    return wrapper;
  }

  function extractTokenPayload(raw) {
    if (!raw || typeof raw !== "object") return {};
    var body = raw.data || raw.result || raw;
    return {
      access_token: body.access_token || raw.access_token || "",
      embed_path:
        (body.destination && body.destination.embed_path) ||
        (raw.destination && raw.destination.embed_path) ||
        "",
    };
  }

  function buildIframeSrc(opts, tokenPayload) {
    var base = (opts.frontendUrl || "http://localhost:3000").replace(/\/+$/, "");
    var path = tokenPayload.embed_path || opts.path || "/en";
    if (path.charAt(0) !== "/") path = "/" + path;

    var url = new URL(base + path);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Unsupported frontendUrl protocol: " + url.protocol);
    }
    if (opts.clientId) url.searchParams.set("client_id", opts.clientId);
    if (tokenPayload.access_token) {
      url.searchParams.set("access_token", tokenPayload.access_token);
    }
    return url.toString();
  }

  function renderError(container, message) {
    container.replaceChildren();
    var box = document.createElement("div");
    box.style.cssText =
      "padding:16px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-family:sans-serif;border-radius:8px;font-size:14px;";
    box.textContent = "The Teacher App Embed Error: " + message;
    container.appendChild(box);
  }

  function renderIframe(container, src, opts) {
    container.replaceChildren();
    var iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = opts.title || "The Teacher App";
    iframe.style.width = opts.width || "100%";
    iframe.style.height = opts.height || "100vh";
    iframe.style.border = "0";
    iframe.style.display = "block";
    iframe.setAttribute(
      "allow",
      "autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write"
    );
    iframe.setAttribute("allowfullscreen", "");
    container.appendChild(iframe);
    return iframe;
  }

  async function fetchTokenFromPartnerEndpoint(opts) {
    var method = (opts.tokenMethod || "POST").toUpperCase();
    var fetchOpts = {
      method: method,
      credentials: opts.credentials || "same-origin",
      headers: { Accept: "application/json" },
    };
    var endpointUrl;
    try {
      endpointUrl = new URL(opts.partnerEndpoint, window.location.href);
    } catch {
      throw new Error("Invalid partnerEndpoint URL.");
    }
    if (endpointUrl.protocol !== "https:" && endpointUrl.protocol !== "http:") {
      throw new Error("Unsupported partnerEndpoint protocol: " + endpointUrl.protocol);
    }
    if (endpointUrl.hostname.indexOf("ngrok") !== -1) {
      fetchOpts.headers["ngrok-skip-browser-warning"] = "true";
    }
    if (method !== "GET" && method !== "HEAD") {
      fetchOpts.headers["Content-Type"] = "application/json";
      fetchOpts.body = JSON.stringify({
        client_id: opts.clientId || undefined,
      });
    }
    var res = await fetch(opts.partnerEndpoint, fetchOpts);
    var json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || json.error || "Token endpoint returned " + res.status);
    }
    return extractTokenPayload(json);
  }

  async function mount(customOpts) {
    var scriptEl = customOpts && customOpts._scriptEl ? customOpts._scriptEl : null;
    var opts = Object.assign(
      {
        frontendUrl: "http://localhost:3000",
        path: "/en",
        width: "100%",
        height: "100vh",
      },
      customOpts || {}
    );

    var container = resolveContainer(scriptEl, opts.container);

    try {
      if (!opts.partnerEndpoint) {
        throw new Error("data-partner-endpoint is required to generate access_token.");
      }

      container.textContent = "Loading The Teacher App...";
      var tokenPayload = await fetchTokenFromPartnerEndpoint(opts);
      if (!tokenPayload.access_token) {
        throw new Error("Token endpoint response did not include access_token.");
      }

      var src = buildIframeSrc(opts, tokenPayload);
      return renderIframe(container, src, opts);
    } catch (err) {
      renderError(container, err && err.message ? err.message : String(err));
      return null;
    }
  }

  window.TeacherAppEmbed = { mount: mount };

  var currentScript = findScriptTag();
  if (currentScript && currentScript.dataset) {
    var ds = currentScript.dataset;
    var hasConfig = ds.partnerEndpoint || ds.clientId || ds.frontendUrl;
    if (hasConfig && ds.autoMount !== "false") {
      var init = function () {
        mount({
          _scriptEl: currentScript,
          container: ds.container || "",
          frontendUrl: ds.frontendUrl || "http://localhost:3000",
          path: ds.path || "/en",
          clientId: ds.clientId || "",
          partnerEndpoint: ds.partnerEndpoint || "",
          tokenMethod: ds.tokenMethod || "POST",
          credentials: ds.credentials || "same-origin",
          width: ds.width || "100%",
          height: ds.height || "100vh",
          title: ds.title || "The Teacher App",
        });
      };
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
      } else {
        init();
      }
    }
  }
})(window, document);
