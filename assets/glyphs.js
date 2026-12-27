/* Μνημόνιο Τσέπης — assets/glyphs.js
   ΑΥΣΤΗΡΟΣ ΚΑΝΟΝΑΣ: ΟΧΙ EMOJI.
   Αντικατάσταση με SVG (currentColor), όχι σβήσιμο — να μη χάνεται σημασία:
     ★ ☆      -> αστέρι γεμάτο / κενό                (καρφίτσωμα)
     ● ◐ ○    -> κουκκίδα πλήρης / μισή / δακτύλιος  (βεβαιότητα)
     ▸ ► ▾ ▼  -> γωνία δεξιά / κάτω                  (ανάπτυγμα)
   Κάθε άλλο εικονόγραμμα αφαιρείται. Η τυπογραφία (→ ‹ › ≥ ≤ · — « ») μένει.
   ΕΠΙΔΟΣΕΙΣ: μία μόνο διέλευση ανά πλαίσιο (processNode), χωρίς querySelectorAll("*"),
   χωρίς επαναληπτικές σαρώσεις και πολλαπλά setTimeout. Δεν αγγίζει core.js, domains,
   legal.js, modals, PDF, signs, ids/πεδία. Καμία δικτυακή κλήση. Κανένας ήχος. */
(function () {
  "use strict";
  if (window.__mnGlyphs) return;
  window.__mnGlyphs = true;

  var MAP = {
    "\u2605": "star1", "\u2B50": "star1",
    "\u2606": "star0",
    "\u25CF": "dot1", "\u26AB": "dot1",
    "\u25D0": "dotH",
    "\u25CB": "dot0", "\u26AA": "dot0",
    "\u25B8": "chevR", "\u25BA": "chevR", "\u276F": "chevR",
    "\u25BE": "chevD", "\u25BC": "chevD", "\u2304": "chevD"
  };

  var EMOJI = new RegExp(
    "[\\u{1F000}-\\u{1FAFF}\\u{2700}-\\u{27BF}\\u{FE00}-\\u{FE0F}\\u{20E3}" +
    "\\u{1F1E6}-\\u{1F1FF}\\u{2600}-\\u{26FF}\\u{2B00}-\\u{2BFF}" +
    "\\u{25A0}-\\u{25FF}\\u{2300}-\\u{23FF}]", "u");

  function has(s) {
    if (!s) return false;
    for (var i = 0; i < s.length; i++) if (MAP[s[i]]) return true;
    EMOJI.lastIndex = 0;
    return EMOJI.test(s);
  }

  function icon(kind) {
    if (kind === "star1" || kind === "star0") {
      var d = "M12 3.6l2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 17l-5.25 2.75 1-5.85L3.5 9.75l5.9-.85L12 3.6z";
      var f = kind === "star1"
        ? 'fill="currentColor"'
        : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"';
      return '<svg class="mn-g mn-star" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" focusable="false"><path d="' + d + '" ' + f + '/></svg>';
    }
    if (kind === "dot1") {
      return '<svg class="mn-g mn-dot" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5.4" fill="currentColor"/></svg>';
    }
    if (kind === "dotH") {
      return '<svg class="mn-g mn-dot" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">' +
        '<circle cx="8" cy="8" r="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M8 2.6a5.4 5.4 0 000 10.8z" fill="currentColor"/></svg>';
    }
    if (kind === "dot0") {
      return '<svg class="mn-g mn-dot" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    }
    var p = kind === "chevD" ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6";
    return '<svg class="mn-g mn-chev" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="' + p + '" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function esc(ch) {
    return ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch;
  }

  function toHTML(text) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (MAP[ch]) { out += icon(MAP[ch]); continue; }
      EMOJI.lastIndex = 0;
      if (EMOJI.test(ch)) continue;
      out += esc(ch);
    }
    return out.replace(/[ \t]{2,}/g, " ");
  }

  function toPlain(text) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (MAP[ch]) continue;
      EMOJI.lastIndex = 0;
      if (EMOJI.test(ch)) continue;
      out += ch;
    }
    return out.replace(/[ \t]{2,}/g, " ").trim();
  }

  var CSS = [
    ".mn-g{display:inline-block;vertical-align:-.16em;flex:0 0 auto;pointer-events:none}",
    ".mn-gw{display:inline}",
    ".mnc .fav .mn-star,.anrel .mn-star{width:20px;height:20px;vertical-align:-.22em}",
    ".mnc .tg .mn-chev,.andich-h .mn-chev{width:13px;height:13px;margin-right:3px}",
    ".anopt .dot .mn-dot,.disc-badge .mn-dot{width:11px;height:11px}",
    ".mnc .fav{display:inline-flex;align-items:center;justify-content:center}",
    ".mnc .tg,.andich-h{display:inline-flex;align-items:center;gap:2px}",
    "html{scrollbar-width:thin;scrollbar-color:var(--blue,#2f6fed) var(--bg2,#0b1322)}",
    "::-webkit-scrollbar{width:10px;height:10px}",
    "::-webkit-scrollbar-track{background:var(--bg2,#0b1322)}",
    "::-webkit-scrollbar-thumb{border-radius:10px;border:2px solid var(--bg2,#0b1322);",
    "background:linear-gradient(180deg,var(--blue,#2f6fed),var(--violet,#8b5cf6))}",
    "::-webkit-scrollbar-thumb:hover{background:var(--cyan,#22d3ee)}",
    ".view::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--cyan,#22d3ee),var(--blue,#2f6fed))}",
    "@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}"
  ].join("");

  function inject() {
    if (document.getElementById("mn-glyphs-css")) return;
    var s = document.createElement("style");
    s.id = "mn-glyphs-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1 };
  function processNode(node) {
    if (!node || node.nodeType !== 1) return;
    if (SKIP[node.nodeName]) return;
    if (node.classList && (node.classList.contains("mn-g") || node.classList.contains("mn-gw"))) return;

    var kids = node.childNodes;
    for (var i = kids.length - 1; i >= 0; i--) {
      var c = kids[i];
      if (c.nodeType === 3) {
        if (has(c.nodeValue)) {
          var span = document.createElement("span");
          span.className = "mn-gw";
          span.setAttribute("data-mn-g", "1");
          span.innerHTML = toHTML(c.nodeValue);
          node.replaceChild(span, c);
        }
      } else if (c.nodeType === 1) {
        processNode(c);
      }
    }

    var a0 = node.getAttribute && node.getAttribute("aria-label");
    if (a0 && has(a0)) node.setAttribute("aria-label", toPlain(a0));
    var a1 = node.getAttribute && node.getAttribute("title");
    if (a1 && has(a1)) node.setAttribute("title", toPlain(a1));
    var a2 = node.getAttribute && node.getAttribute("placeholder");
    if (a2 && has(a2)) node.setAttribute("placeholder", toPlain(a2));
    var a3 = node.getAttribute && node.getAttribute("alt");
    if (a3 && has(a3)) node.setAttribute("alt", toPlain(a3));
    if ((node.tagName === "INPUT" || node.tagName === "TEXTAREA") && node.value && has(node.value)) {
      node.value = toPlain(node.value);
    }
  }

  var raf = 0, dirtyRoot = null;
  function sweep(root) {
    dirtyRoot = root || dirtyRoot || document.body;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var r = dirtyRoot || document.body;
      dirtyRoot = null;
      try { processNode(r); } catch (e) {}
    });
  }

  function boot() {
    inject();
    sweep(document.body);

    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "characterData") {
          if (r.target.parentNode) sweep(r.target.parentNode);
          continue;
        }
        if (r.type === "attributes") { sweep(r.target); continue; }
        if (r.type === "childList") {
          for (var j = 0; j < r.addedNodes.length; j++) {
            var nd = r.addedNodes[j];
            if (nd.nodeType === 3) { if (has(nd.nodeValue || "")) { sweep(nd.parentNode); } continue; }
            if (nd.nodeType !== 1) continue;
            if (nd.classList && (nd.classList.contains("mn-g") || nd.classList.contains("mn-gw"))) continue;
            if (nd.nodeName === "SVG" || nd.nodeName === "svg") continue;
            sweep(nd);
          }
        }
      }
    });
    mo.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["aria-label", "title", "placeholder", "alt", "value"]
    });

    window.addEventListener("load", function () { sweep(document.body); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
