/* Μνημόνιο Τσέπης — assets/amounts.js
   ΔΙΟΡΘΩΣΗ ΑΣΥΜΦΩΝΙΑΣ ΠΟΣΩΝ (500 € στη σύνοψη / 300 € στην περιγραφή).
   Αιτία: το n4830-35 είναι ΕΝΑ legal id για ΟΛΟΚΛΗΡΟ τον πίνακα 46 γραμμών του
   ν.4830/2021. Η επιλογή «πρώτης γραμμής» έδειχνε 500 € (αριθμός ζώων, α/α26)
   ενώ η κάρτα αφορούσε τη γραμμή 21 (300 €, περίπατος). Η ποινή ερχόταν από άλλο άρθρο.
   ΚΑΝΟΝΑΣ: ποσό/ποινή εμφανίζεται ΜΟΝΟ όταν προσδιορίζεται μονοσήμαντα.
     1. φίλτρο κατηγορίας (legal.cat πρέπει να περιέχει το cat της κάρτας)
     2. «γραμμή N» / «α/α N» στο κείμενο της κάρτας -> ακριβής γραμμή (refs α/αN)
     3. ρητό ποσό στο κείμενο -> ταίριασμα με τη γραμμή
     4. μία μόνο υποψήφια -> αυτή
     5. αλλιώς «κατά περίπτωση» + ΟΛΕΣ οι υποψήφιες collapsible. Ποτέ μαντεμένη τιμή.
   Δεν αγγίζει core.js, domains, legal.js, penalties.js, modals, PDF, signs, ids/πεδία.
   Καμία δικτυακή κλήση. Κανένας ήχος — εργαλείο πεδίου. */
(function () {
  "use strict";
  if (window.__mnAmounts) return;
  window.__mnAmounts = true;

  var LM = null, CM = null;
  function maps() {
    if (LM) return;
    LM = {}; (window.MNIM_LEGAL || []).forEach(function (l) { if (l && l.id) LM[l.id] = l; });
    CM = {}; (window.MNIM_CARDS || []).forEach(function (c) { if (c && c.id) CM[c.id] = c; });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function num(n) { return Number(n).toLocaleString("el-GR"); }
  function money(a) {
    if (a == null) return null;
    if (typeof a === "number") return num(a) + " €";
    if (Array.isArray(a)) return a.map(num).join(" / ") + " €";
    if (a.min != null && a.max != null) return num(a.min) + "–" + num(a.max) + " €";
    if (a.min != null) return "≥ " + num(a.min) + " €";
    if (a.max != null) return "≤ " + num(a.max) + " €";
    if (a.kapnistis != null) return num(a.kapnistis) + " / " + num(a.ypeythynos) + " €";
    return null;
  }
  function flat(a, out) {
    out = out || [];
    if (a == null) return out;
    if (typeof a === "number") { out.push(a); return out; }
    if (Array.isArray(a)) { a.forEach(function (x) { flat(x, out); }); return out; }
    ["min", "max", "kapnistis", "ypeythynos"].forEach(function (k) { if (a[k] != null) out.push(a[k]); });
    return out;
  }
  function dl(d) {
    if (!d || d.n == null) return null;
    var u = d.eidos === "μήνες" ? (d.n === 1 ? "μήνα" : "μήνες") : (d.n === 1 ? "ημέρα" : "ημέρες");
    var q = d.eidos === "εργάσιμες" ? " ΕΡΓΑΣΙΜΕΣ" : (d.eidos === "ημερολογιακές" ? " ΗΜΕΡΟΛΟΓΙΑΚΕΣ" : "");
    return d.n + " " + u + q + (d.from ? " από " + d.from : "");
  }
  function cardText(c) {
    return [c.key && c.key.text, c.teaser].concat((c.warns || []).map(function (w) { return w.text; }))
      .filter(Boolean).join(" ");
  }
  function catOK(row, c) {
    var l = LM[row.legal];
    if (!l || !Array.isArray(l.cat) || !l.cat.length) return true;
    return l.cat.indexOf(c.cat) > -1;
  }
  function candidates(tbl, c) {
    var ids = c.legal || [];
    return (window[tbl] || []).filter(function (x) {
      return x.legal && ids.indexOf(x.legal) > -1 && catOK(x, c);
    });
  }
  function pickFine(c) {
    var all = candidates("MNIM_FINES", c);
    if (!all.length) return { row: null, all: [], why: "none" };
    if (all.length === 1) return { row: all[0], all: all, why: "single" };
    var t = cardText(c);
    var lm = t.match(/(?:γραμμή|α\/α|α\.α\.)\s*(\d+)/i);
    if (lm) {
      var n = lm[1];
      var byLine = all.filter(function (x) {
        return new RegExp("(?:α/α|γραμμή)\\s*" + n + "(?!\\d)", "i").test(String(x.refs || ""));
      });
      if (byLine.length === 1) return { row: byLine[0], all: all, why: "line" };
      if (byLine.length > 1) all = byLine;
    }
    var am = [], re2 = /(\d[\d.]*)\s*(?:ευρώ|€)/gi, m;
    while ((m = re2.exec(t))) am.push(parseInt(m[1].replace(/\./g, ""), 10));
    if (am.length) {
      var byAmt = all.filter(function (x) {
        return flat(x.amountEuro).some(function (v) { return am.indexOf(v) > -1; });
      });
      if (byAmt.length === 1) return { row: byAmt[0], all: all, why: "amount" };
      if (byAmt.length > 1) all = byAmt;
    }
    return { row: null, all: all, why: "ambiguous" };
  }
  function pickPoine(c) {
    var all = candidates("MNIM_POINES", c);
    if (!all.length) return { row: null, all: [], why: "none" };
    if (all.length === 1) return { row: all[0], all: all, why: "single" };
    var t = cardText(c).toLowerCase();
    var byPen = all.filter(function (x) {
      var f = String(x.filakisi || "").toLowerCase();
      if (!f) return false;
      var key = f.split(/[|·]/)[0].trim();
      return key.length > 3 && t.indexOf(key) > -1;
    });
    if (byPen.length === 1) return { row: byPen[0], all: all, why: "text" };
    return { row: null, all: all, why: "ambiguous" };
  }

  var CSS = [
    ".mx-amb{font-weight:700;color:var(--mute);font-size:.8rem;border:1px dashed var(--line2);border-radius:999px;padding:2px 9px}",
    ".mx-pick{margin-bottom:12px;border:1px solid var(--line2);border-radius:10px;overflow:hidden;background:var(--surface)}",
    ".mx-pick>summary{padding:10px 12px;font-size:.82rem;font-weight:800;cursor:pointer;list-style:none;color:var(--amber)}",
    ".mx-pick>summary::-webkit-details-marker{display:none}",
    ".mx-pick>summary::before{content:'>';display:inline-block;margin-right:6px;font-weight:800;transition:transform .15s}",
    ".mx-pick[open]>summary::before{transform:rotate(90deg)}",
    ".mx-pick .mx-pi{padding:9px 12px;border-top:1px dashed var(--line);font-size:.86rem;line-height:1.45}",
    ".mx-pick .mx-pi b{color:var(--amber);font-variant-numeric:tabular-nums}",
    ".mx-pick .mx-pi i{display:block;font-style:normal;color:var(--mute);font-size:.76rem;margin-top:3px}"
  ].join("");
  function inject() {
    if (document.getElementById("mn-amounts-css")) return;
    var s = document.createElement("style"); s.id = "mn-amounts-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function summaryHTML(c) {
    var F = pickFine(c), P = pickPoine(c), h = "";
    if (F.row) { var m = money(F.row.amountEuro); if (m) h += '<span class="fine">' + esc(m) + (F.row.per ? " / " + esc(F.row.per) : "") + '</span>'; }
    else if (F.all.length) h += '<span class="mx-amb">Πρόστιμο: κατά περίπτωση</span>';
    if (P.row && P.row.filakisi) h += '<span class="pen">' + esc(P.row.filakisi) + '</span>';
    else if (P.all.length) h += '<span class="mx-amb">Ποινή: κατά περίπτωση</span>';
    var ms = (F.row && F.row.adminMeasure) || (P.row && P.row.adminMeasure);
    if (ms) h += '<span class="ms">' + esc(String(ms).split(".")[0].slice(0, 64)) + '</span>';
    return h;
  }
  function pickList(title, rows, isFine) {
    if (!rows.length) return "";
    var h = '<details class="mx-pick"><summary>' + esc(title) + ' — διάλεξε περίπτωση (' + rows.length + ')</summary>';
    rows.forEach(function (x) {
      if (isFine) {
        var m = money(x.amountEuro), d = dl(x.deadline);
        h += '<div class="mx-pi"><b>' + esc(m || "ποσό μη επαληθευμένο") + '</b> ' + esc(x.case || "") +
          (x.per ? " · ανά " + esc(x.per) : "") + '<i>' + esc(x.refs || "") + (d ? " · αντιρρήσεις " + esc(d) : "") + '</i></div>';
      } else {
        h += '<div class="mx-pi"><b>' + esc(x.filakisi || "—") + '</b> ' + esc(x.offense || "") +
          '<i>' + esc(x.eidos || "") + (x.dioxi ? " · δίωξη " + esc(x.dioxi) : "") + '</i></div>';
      }
    });
    return h + "</details>";
  }
  function actHTML(c) {
    var F = pickFine(c), P = pickPoine(c), acts = [];
    if (c.key && c.key.text) acts.push({ k: c.key.type === "dont" ? "ΜΗΝ" : "ΚΑΝΕ", t: c.key.text, cls: c.key.type === "dont" ? "dont" : "do" });
    if (F.row) {
      var m = money(F.row.amountEuro), d = dl(F.row.deadline);
      acts.push({ k: "ΠΡΟΣΤΙΜΟ", t: (m || "ποσό μη επαληθευμένο") + (F.row.per ? " ανά " + F.row.per : "") + (d ? " · αντιρρήσεις " + d : "") + (F.row.remedy ? " · " + F.row.remedy : ""), cls: "fine" });
      if (F.row.adminMeasure) acts.push({ k: "ΜΕΤΡΟ", t: F.row.adminMeasure, cls: "measure" });
    } else if (F.all.length) acts.push({ k: "ΠΡΟΣΤΙΜΟ", t: "Κατά περίπτωση — δες τις περιπτώσεις παρακάτω. Δεν επιλέγεται αυτόματα.", cls: "fine" });
    if (P.row) {
      acts.push({ k: "ΠΟΙΝΗ", t: (P.row.filakisi || "—") + (P.row.dioxi ? " · δίωξη " + P.row.dioxi : ""), cls: "pen" });
      if (P.row.adminMeasure) acts.push({ k: "ΜΕΤΡΟ", t: P.row.adminMeasure, cls: "measure" });
    } else if (P.all.length) acts.push({ k: "ΠΟΙΝΗ", t: "Κατά περίπτωση — δες τις περιπτώσεις παρακάτω. Δεν επιλέγεται αυτόματα.", cls: "pen" });
    var h = "";
    if (acts.length) {
      h += '<div class="mx-act">';
      acts.forEach(function (a) { h += '<div class="mx-ai ' + a.cls + '"><b>' + esc(a.k) + '</b><span>' + esc(a.t) + '</span></div>'; });
      h += '</div>';
    }
    if (!F.row && F.all.length) h += pickList("ΠΡΟΣΤΙΜΑ", F.all, true);
    if (!P.row && P.all.length) h += pickList("ΠΟΙΝΕΣ", P.all, false);
    return h;
  }

  function inView(el) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    return r.bottom > -160 && r.top < vh + 160;
  }
  function fixCard(n) {
    maps();
    var id = n.getAttribute("data-mnc"), c = CM[id]; if (!c) return;
    var sig = id + "|" + (n.classList.contains("open") ? "o" : "c");
    if (n.getAttribute("data-amt") === sig) return;
    var det = n.querySelector(".det"), html = summaryHTML(c);
    if (det) { if (html) det.innerHTML = html; else det.remove(); }
    else if (html) {
      var cnt = n.querySelector(".cnt"), tg = n.querySelector(".tg");
      var d = document.createElement("div"); d.className = "det"; d.innerHTML = html;
      if (cnt && tg) cnt.insertBefore(d, tg); else if (cnt) cnt.appendChild(d);
    }
    var exp = n.querySelector(".exp");
    if (exp) {
      Array.prototype.forEach.call(exp.querySelectorAll(".mx-pick"), function (p) { p.remove(); });
      var old = exp.querySelector(".mx-act"), block = actHTML(c);
      if (old) {
        var tmp = document.createElement("div"); tmp.innerHTML = block;
        old.parentNode.replaceChild(tmp, old);
        while (tmp.firstChild) tmp.parentNode.insertBefore(tmp.firstChild, tmp);
        tmp.remove();
      } else if (block) {
        var anchor = exp.querySelector(".mx-rep") || exp.querySelector(".mx-arts");
        var t2 = document.createElement("div"); t2.innerHTML = block;
        if (anchor) { while (t2.firstChild) exp.insertBefore(t2.firstChild, anchor); }
        else { while (t2.firstChild) exp.appendChild(t2.firstChild); }
      }
    }
    n.setAttribute("data-amt", sig);
  }
  var queued = false;
  function run() {
    queued = false;
    var list = document.getElementById("list"); if (!list) return;
    var nodes = list.querySelectorAll(".mnc[data-mnc]");
    for (var i = 0; i < nodes.length; i++) if (inView(nodes[i])) fixCard(nodes[i]);
  }
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(run); }
  function boot() {
    inject(); schedule();
    var list = document.getElementById("list");
    if (list) new MutationObserver(schedule).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("click", function (e) {
      var t = e.target; if (t && t.closest && t.closest(".mnc")) setTimeout(schedule, 60);
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
