(function () {
  var KEY = "alcance-lang";

  function preferred() {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "pt") return q;
    try {
      var saved = sessionStorage.getItem(KEY);
      if (saved === "en" || saved === "pt") return saved;
    } catch (e) {}
    return "pt";
  }

  function syncUrl(lang) {
    var url = new URL(window.location.href);
    if (lang === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    var next = url.pathname + url.search + url.hash;
    var now = window.location.pathname + window.location.search + window.location.hash;
    if (next !== now) history.replaceState(null, "", next);
  }

  var textNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
  var ptText = new WeakMap();
  textNodes.forEach(function (el) {
    ptText.set(el, el.tagName === "META" ? (el.getAttribute("content") || "") : el.textContent.trim());
  });

  var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
  var ptAria = new WeakMap();
  ariaNodes.forEach(function (el) {
    ptAria.set(el, el.getAttribute("aria-label") || "");
  });

  var altNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-alt]"));
  var ptAlt = new WeakMap();
  altNodes.forEach(function (el) {
    ptAlt.set(el, el.getAttribute("alt") || "");
  });

  var hrefNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-href]"));
  var ptHref = new WeakMap();
  hrefNodes.forEach(function (el) {
    ptHref.set(el, el.getAttribute("href") || "");
  });

  function apply(lang) {
    var en = lang === "en";
    document.documentElement.lang = en ? "en" : "pt-PT";
    textNodes.forEach(function (el) {
      var value = en ? el.getAttribute("data-en") : ptText.get(el);
      if (value == null) return;
      if (el.tagName === "META") el.setAttribute("content", value);
      else el.textContent = value;
    });
    ariaNodes.forEach(function (el) {
      el.setAttribute("aria-label", en ? el.getAttribute("data-en-aria") : ptAria.get(el));
    });
    altNodes.forEach(function (el) {
      el.setAttribute("alt", en ? el.getAttribute("data-en-alt") : ptAlt.get(el));
    });
    hrefNodes.forEach(function (el) {
      el.setAttribute("href", en ? el.getAttribute("data-en-href") : ptHref.get(el));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (btn) {
      var on = btn.getAttribute("data-set-lang") === (en ? "en" : "pt");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    try { sessionStorage.setItem(KEY, en ? "en" : "pt"); } catch (e) {}
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-set-lang");
      apply(lang);
      syncUrl(lang);
    });
  });

  var initial = preferred();
  apply(initial);
  syncUrl(initial);

  var dialog = document.getElementById("lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  var img = dialog.querySelector("img");
  var cap = dialog.querySelector(".lb-cap");
  var closer = dialog.querySelector("[data-close]");
  Array.prototype.forEach.call(document.querySelectorAll("[data-full]"), function (btn) {
    btn.addEventListener("click", function () {
      var source = btn.querySelector("img");
      img.src = btn.getAttribute("data-full");
      img.alt = source ? source.alt : "";
      if (source) {
        img.width = source.getAttribute("width") || source.naturalWidth || 800;
        img.height = source.getAttribute("height") || source.naturalHeight || 800;
      }
      var figure = btn.closest("figure");
      var caption = figure ? figure.querySelector("figcaption") : null;
      cap.textContent = caption ? caption.textContent.trim() : "";
      dialog.showModal();
    });
  });
  if (closer) closer.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () { img.removeAttribute("src"); });
})();
