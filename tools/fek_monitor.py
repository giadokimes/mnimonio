#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fek_monitor.py  --  ΜΗΧΑΝΙΚΟΣ έλεγχος ΦΕΚ. Δεν κάνει νομική κρίση.

Τι κάνει:
  1. Κατεβάζει διαδοχικά ΦΕΚ (default: τεύχος Α) από το επίσημο API του Εθνικού Τυπογραφείου
     (https://api.et.gr/apiFEK/{τεύχος}/{έτος}/{αριθμός}/pdf).
  2. Εξάγει το κείμενο με pdftotext.
  3. Μετράει πόσες φορές αναφέρεται κάθε στοιχείο του watchlist.json (π.χ. "4830/2021")
     και σημειώνει τι υπάρχει κοντά (λέξεις-κλειδιά, αριθμοί άρθρων).

Τι ΔΕΝ κάνει:
  - Δεν γράφει νομικό περιεχόμενο, δεν αποφασίζει αν κάτι τροποποιεί διάταξη,
    δεν κρίνει αρμοδιότητα περιπολικού. Μια "αναφορά" ΔΕΝ είναι "τροποποίηση".
  - Δεν αγγίζει τη βάση άρθρων σου. Γράφει ΜΟΝΟ στα state/ και reports/.

Μόνο standard library + η εντολή pdftotext (poppler-utils).
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import re
import ssl
import subprocess
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE_PATH = os.path.join(ROOT, "state", "fek_state.json")
REVIEWED_PATH = os.path.join(ROOT, "state", "reviewed.txt")
WATCHLIST_PATH = os.path.join(ROOT, "watchlist.json")
REPORTS_DIR = os.path.join(ROOT, "reports")
NOTIFY_FLAG = os.path.join(REPORTS_DIR, ".notify")

API_BASE = os.environ.get("FEK_API_BASE", "https://api.et.gr").rstrip("/")
BLOB_BASE = os.environ.get(
    "FEK_BLOB_BASE", "https://ia37rg02wpsa01.blob.core.windows.net/fek").rstrip("/")
USER_AGENT = "fek-monitor/1.0 (personal legal-source change check; GitHub Actions)"

ISSUE_NAMES = {1: "Α", 2: "Β", 3: "Γ", 4: "Δ"}

AMEND_KEYWORDS = [  # ΜΟΝΟ ένδειξη παρουσίας λέξης στο κοντινό κείμενο, όχι συμπέρασμα
    "ΤΡΟΠΟΠΟΙ*", "ΑΝΤΙΚΑΘΙΣΤ*", "ΑΝΤΙΚΑΤΑΣΤΑΘ*", "ΚΑΤΑΡΓ*", "ΠΡΟΣΤΙΘΕΤΑΙ", "ΠΡΟΣΤΕΘ*",
    "ΔΙΑΓΡΑΦ*", "ΣΥΜΠΛΗΡΩΝ*", "ΠΑΡΑΤΑΣ*", "ΕΠΕΡΧΟΝΤΑΙ", "ΑΝΑΣΤΕΛΛ*",
]

# ----------------------------------------------------------------------------
# Κανονικοποίηση κειμένου (ίδιο μήκος χαρακτήρων: οι θέσεις μένουν έγκυρες)
# ----------------------------------------------------------------------------

# Λατινικοί ομόγλυφοι -> ελληνικά κεφαλαία. Τα ΦΕΚ συχνά γράφουν "NOMOΣ" με λατινικά
# N,O,M,O, οπότε χωρίς αυτό χάνεται ο τίτλος και οι λέξεις-κλειδιά. Μετάφραση 1:1,
# ίδιο μήκος, άρα οι θέσεις (spans) μένουν έγκυρες.
_HOMO = str.maketrans("ABEZHIKMNOPYTX", "ΑΒΕΖΗΙΚΜΝΟΡΥΤΧ")


def fold(text):
    """Κεφαλαία, χωρίς τόνους/διαλυτικά, λατινικοί ομόγλυφοι -> ελληνικά. Ίδιο μήκος."""
    out = []
    for ch in text:
        d = unicodedata.normalize("NFD", ch)
        base = d[0] if d else ch
        up = base.upper()
        out.append((up if len(up) == 1 else base).translate(_HOMO))
    return "".join(out)


_HYPHEN = re.compile(r"(?<=[^\W\d_])-[ \t]*\n[ \t]*(?=[^\W\d_])")


def clean_text(raw):
    t = raw.replace("\f", "\n")
    t = _HYPHEN.sub("", t)
    t = t.replace("\u00ad", "")
    t = re.sub(r"\s+", " ", t)
    return t


def compile_pattern(p):
    """Απλό μοτίβο -> regex. Λέξεις με κενά, '/' με προαιρετικά κενά, '*' = όποια γράμματα."""
    toks = fold(p.strip()).split()
    parts = []
    for t in toks:
        segs = [re.escape(s).replace(r"\*", r"\w*") for s in t.split("/")]
        parts.append(r"\s*/\s*".join(segs))
    body = r"\s+".join(parts)
    return re.compile(r"(?<![\w/])" + body + r"(?![\w/])")


# ----------------------------------------------------------------------------
# Watchlist
# ----------------------------------------------------------------------------

def load_watchlist():
    with open(WATCHLIST_PATH, encoding="utf-8") as f:
        wl = json.load(f)
    if wl.get("version") != 1:
        raise SystemExit("watchlist.json: αναμενόταν \"version\": 1")
    srcs = []
    seen = set()
    for s in wl.get("sources", []):
        sid = s["id"]
        if sid in seen:
            raise SystemExit("watchlist.json: διπλό id: %s" % sid)
        seen.add(sid)
        pats = s.get("patterns", [])
        if not pats:
            raise SystemExit("watchlist.json: το %s δεν έχει patterns" % sid)
        srcs.append({
            "id": sid,
            "regexes": [compile_pattern(p) for p in pats],
            "articles": [fold(str(a)).strip() for a in s.get("articles", [])],
        })
    wl["_sources"] = srcs
    wl.setdefault("issues", [1])
    wl.setdefault("start", {})
    wl.setdefault("gap_tolerance", 5)
    wl.setdefault("max_new_per_run", 600)
    wl.setdefault("delay_seconds", 0.8)
    wl.setdefault("window_chars", 400)
    return wl


# ----------------------------------------------------------------------------
# Δίκτυο
# ----------------------------------------------------------------------------

class RateLimited(Exception):
    pass


class Fetcher:
    def __init__(self, delay):
        self.delay = delay
        self.ctx_ok = ssl.create_default_context()
        self.ctx_bad = ssl._create_unverified_context()
        self.insecure_used = False
        self.requests = 0

    def _once(self, url, timeout, ctx):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
                return r.status, r.read(), ""
        except urllib.error.HTTPError as e:
            try:
                e.read()
            except Exception:
                pass
            return e.code, None, "HTTP %s" % e.code
        except Exception as e:  # URLError, SSL, timeout, reset...
            return 0, None, "%s: %s" % (type(e).__name__, e)

    def get(self, url, timeout=120):
        self.requests += 1
        status, body, err = self._once(url, timeout, self.ctx_ok)
        if status == 0 and "CERTIFICATE_VERIFY_FAILED" in err:
            status, body, err = self._once(url, timeout, self.ctx_bad)
            if status:
                self.insecure_used = True
        time.sleep(self.delay)
        if status == 403:  # το API επιστρέφει 403 όταν ξεπεραστεί το όριο των 100 αιτημάτων/λεπτό
            time.sleep(65)
            self.requests += 1
            status, body, err = self._once(url, timeout, self.ctx_bad if self.insecure_used else self.ctx_ok)
            time.sleep(self.delay)
            if status == 403:
                raise RateLimited(url)
        return status, body, err


def api_url(issue, year, num):
    return "%s/apiFEK/%d/%d/%d/pdf" % (API_BASE, issue, year, num)


def blob_url(issue, year, num):
    return "%s/%02d/%d/%d%02d%05d.pdf" % (BLOB_BASE, issue, year, year, issue, num)


def viewer_hint(issue, year, num):
    return api_url(issue, year, num)


def fetch_fek(f, issue, year, num):
    """Επιστρέφει (kind, data, source, detail). kind: ok | notfound | error"""
    details = []
    api_404 = False
    for attempt in range(3):
        st, body, err = f.get(api_url(issue, year, num))
        if st == 200 and body and body[:4] == b"%PDF":
            return "ok", body, "api.et.gr", ""
        if st == 200:
            details.append("api: HTTP 200 αλλά όχι PDF (πρώτα bytes: %r)" % (body or b"")[:20])
            break
        if st == 404:
            api_404 = True
            details.append("api: 404")
            break
        details.append("api: %s" % (err or st))
        time.sleep(3 * (attempt + 1))
    # εφεδρική διαδρομή (η ίδια που χρησιμοποιεί η πύλη search.et.gr) - ΜΗ τεκμηριωμένη
    st, body, err = f.get(blob_url(issue, year, num))
    if st == 200 and body and body[:4] == b"%PDF":
        return "ok", body, "blob(εφεδρικό)", "; ".join(details)
    details.append("blob: %s" % (err or st))
    if api_404:
        return "notfound", None, "", "; ".join(details)
    return "error", None, "", "; ".join(details)


# ----------------------------------------------------------------------------
# Επεξεργασία ενός PDF
# ----------------------------------------------------------------------------

def pdf_to_text(data):
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, "x.pdf")
        with open(p, "wb") as fh:
            fh.write(data)
        try:
            r = subprocess.run(
                ["pdftotext", "-enc", "UTF-8", "-q", p, "-"],
                capture_output=True, timeout=180)
        except FileNotFoundError:
            raise SystemExit("Λείπει η εντολή pdftotext (apt-get install poppler-utils)")
        except subprocess.TimeoutExpired:
            return None, 0, "pdftotext timeout"
        if r.returncode != 0:
            return None, 0, "pdftotext rc=%d: %s" % (r.returncode, r.stderr.decode("utf-8", "replace")[:200])
        raw = r.stdout.decode("utf-8", "replace")
        return raw, raw.count("\f"), ""


_TITLE_RE = re.compile(
    r"(ΝΟΜΟΣ|ΠΡΟΕΔΡΙΚΟ ΔΙΑΤΑΓΜΑ|ΠΡΑΞΗ ΝΟΜΟΘΕΤΙΚΟΥ ΠΕΡΙΕΧΟΜΕΝΟΥ)\s+(?:ΥΠ\W{0,2}\s*)?(?:ΑΡΙΘΜ?\W{0,3}\s*)?(\d{1,5})")


def analyse(data, wl):
    raw, pages, err = pdf_to_text(data)
    rec = {
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "pages": pages,
    }
    if raw is None:
        rec.update(text_ok=False, note="Αποτυχία εξαγωγής κειμένου: " + err, chars=0, hits=[])
        return rec
    clean = clean_text(raw)
    norm = fold(clean)
    letters = re.findall(r"[^\W\d_]", norm)
    greek = [c for c in letters if "\u0391" <= c <= "\u03A9"]
    gr_ratio = (len(greek) / len(letters)) if letters else 0.0
    chars = len(letters)
    per_page = chars / max(pages, 1)
    rec.update(chars=chars, greek_ratio=round(gr_ratio, 3))
    m = _TITLE_RE.search(norm[:6000])
    rec["title_guess"] = ("%s %s (εικασία από κείμενο, ΜΗ επαληθευμένη)" % (m.group(1), m.group(2))) if m else ""
    if per_page < 150:
        rec.update(text_ok=False, hits=[],
                   note="ΔΕΝ ΕΛΕΓΧΘΗΚΕ: το PDF δεν έχει (αρκετό) επιλέξιμο κείμενο — πιθανή σάρωση εικόνας")
        return rec
    if gr_ratio < 0.5:
        rec.update(text_ok=False, hits=[],
                   note="ΔΕΝ ΕΛΕΓΧΘΗΚΕ: το κείμενο δεν φαίνεται ελληνικό (κακή κωδικοποίηση γραμματοσειράς;)")
        return rec
    rec["text_ok"] = True
    rec["note"] = ""
    win = int(wl["window_chars"])
    hits = []
    for src in wl["_sources"]:
        spans = []
        for rx in src["regexes"]:
            spans.extend((m.start(), m.end()) for m in rx.finditer(norm))
        if not spans:
            continue
        spans.sort()
        merged = []  # ένωση επικαλυπτόμενων
        for s, e in spans:
            if merged and s <= merged[-1][1]:
                merged[-1] = (merged[-1][0], max(e, merged[-1][1]))
            else:
                merged.append((s, e))
        kws, arts, snips = set(), set(), []
        art_rx = re.compile(r"ΑΡΘΡ\w*\s+(\d{1,4}[Α-Ω]?)")
        for s, e in merged:
            w0, w1 = max(0, s - win), min(len(norm), e + win)
            window = norm[w0:w1]
            for kw in AMEND_KEYWORDS:
                if re.search(r"(?<!\w)" + kw.replace("*", r"\w*") + r"(?!\w)", window):
                    kws.add(kw)
            for am in art_rx.finditer(window):
                arts.add(am.group(1))
            if len(snips) < 3:
                a, b = max(0, s - 140), min(len(clean), e + 140)
                snips.append(clean[a:b].strip())
        rec_hit = {
            "id": src["id"],
            "count": len(merged),
            "keywords": sorted(kws),
            "articles_near": sorted(arts, key=lambda x: (len(x), x)),
            "snippets": snips,
        }
        if src["articles"]:
            rec_hit["watched_articles_near"] = sorted(set(src["articles"]) & arts, key=lambda x: (len(x), x))
        hits.append(rec_hit)
    rec["hits"] = hits
    return rec


# ----------------------------------------------------------------------------
# Κατάσταση
# ----------------------------------------------------------------------------

def load_state():
    if os.path.exists(STATE_PATH):
        with open(STATE_PATH, encoding="utf-8") as f:
            st = json.load(f)
    else:
        st = {}
    st.setdefault("schema", 1)
    st.setdefault("streams", {})   # "1/2026": {"last_ok": N}
    st.setdefault("missing", [])   # ["1/2026/57", ...]
    st.setdefault("docs", {})      # "1/2026/9": {...}
    return st


def save_state(st):
    os.makedirs(os.path.dirname(STATE_PATH), exist_ok=True)
    tmp = STATE_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1, sort_keys=True)
    os.replace(tmp, STATE_PATH)


def load_reviewed():
    out = set()
    if os.path.exists(REVIEWED_PATH):
        with open(REVIEWED_PATH, encoding="utf-8") as f:
            for line in f:
                line = line.split("#", 1)[0].strip()
                if line:
                    out.add(line.split()[0])
    return out


def doc_label(key):
    i, y, n = key.split("/")
    return "ΦΕΚ %s %s/%s" % (ISSUE_NAMES.get(int(i), "τεύχος " + i), n, y)


# ----------------------------------------------------------------------------
# Κύριο πέρασμα
# ----------------------------------------------------------------------------

def run(args):
    wl = load_watchlist()
    st = load_state()
    f = Fetcher(float(wl["delay_seconds"]))
    new_keys, errors, warnings = [], [], []
    budget = int(wl["max_new_per_run"])
    incomplete = False

    def process(issue, year, num, key):
        kind, data, source, detail = fetch_fek(f, issue, year, num)
        if kind != "ok":
            return kind, detail
        rec = analyse(data, wl)
        rec.update(issue=issue, year=year, num=num, source_used=source,
                   fetched_at=dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        if source != "api.et.gr":
            warnings.append("%s: το PDF ήρθε από την εφεδρική διαδρομή (%s)" % (doc_label(key), detail))
        st["docs"][key] = rec
        new_keys.append(key)
        return "ok", ""

    try:
        if args.only:
            i, y, n = [int(x) for x in args.only.split("/")]
            key = "%d/%d/%d" % (i, y, n)
            kind, detail = process(i, y, n, key)
            if kind != "ok":
                errors.append("%s: %s (%s)" % (doc_label(key), kind, detail))
        else:
            # 1) ξαναδοκιμή όσων έλειπαν
            still = []
            for key in list(st["missing"]):
                i, y, n = [int(x) for x in key.split("/")]
                kind, detail = process(i, y, n, key)
                if kind == "notfound":
                    still.append(key)
                elif kind == "error":
                    still.append(key)
                    errors.append("%s: %s" % (doc_label(key), detail))
            st["missing"] = still

            # 2) νέα ΦΕΚ ανά (τεύχος, έτος)
            this_year = dt.datetime.now(dt.timezone.utc).year
            years = {int(y): int(n) for y, n in wl["start"].items()}
            years.setdefault(this_year, 1)
            for issue in wl["issues"]:
                for year in sorted(years):
                    skey = "%d/%d" % (issue, year)
                    stream = st["streams"].setdefault(skey, {"last_ok": years[year] - 1})
                    n = stream["last_ok"] + 1
                    misses, pending = 0, []
                    while True:
                        if budget <= 0:
                            incomplete = True
                            break
                        key = "%d/%d/%d" % (issue, year, n)
                        if key in st["docs"]:
                            stream["last_ok"] = max(stream["last_ok"], n)
                            n += 1
                            continue
                        budget -= 1
                        kind, detail = process(issue, year, n, key)
                        if kind == "ok":
                            for pk in pending:
                                if pk not in st["missing"]:
                                    st["missing"].append(pk)
                                    warnings.append("%s: δεν βρέθηκε (404) ενώ υπάρχουν μεταγενέστερα τεύχη — θα ξαναδοκιμαστεί σε κάθε εκτέλεση" % doc_label(pk))
                            pending, misses = [], 0
                            stream["last_ok"] = n
                            n += 1
                        elif kind == "notfound":
                            misses += 1
                            pending.append(key)
                            n += 1
                            if misses > int(wl["gap_tolerance"]):
                                break
                        else:
                            errors.append("%s: %s" % (doc_label(key), detail))
                            break
    except RateLimited as e:
        errors.append("Όριο αιτημάτων (HTTP 403 και μετά από αναμονή 65s) στο %s — η εκτέλεση σταμάτησε· συνεχίζει την επόμενη φορά" % e)
        incomplete = True
    finally:
        save_state(st)

    if f.insecure_used:
        warnings.append("Η επαλήθευση πιστοποιητικού TLS απέτυχε και χρησιμοποιήθηκε μη επαληθευμένη σύνδεση (το περιεχόμενο των PDF δεν έχει ελεγχθεί κρυπτογραφικά).")
    if incomplete and not any("Όριο αιτημάτων" in e for e in errors):
        warnings.append("Η εκτέλεση έφτασε το όριο max_new_per_run — τα υπόλοιπα ΦΕΚ θα σαρωθούν στην επόμενη.")

    write_reports(wl, st, new_keys, errors, warnings, f)
    ok_fetches = len(new_keys)
    if errors and ok_fetches == 0:
        return 2   # τίποτα δεν δούλεψε -> αποτυχία job -> ειδοποίηση από το GitHub
    return 0


# ----------------------------------------------------------------------------
# Αναφορές
# ----------------------------------------------------------------------------

DISCLAIMER = (
    "> **Μηχανική ένδειξη, όχι νομική κρίση.** Μια «αναφορά» σημαίνει ότι το κείμενο του ΦΕΚ περιέχει το μοτίβο· "
    "ΔΕΝ σημαίνει ότι η διάταξη τροποποιήθηκε. Οι «λέξεις-κλειδιά» και οι «αριθμοί άρθρων» είναι απλώς ό,τι υπάρχει "
    "κοντά στο κείμενο. Κάθε εύρημα πρέπει να διαβαστεί στο ίδιο το ΦΕΚ (σύνδεσμος PDF) πριν αγγίξεις τη βάση σου."
)


def doc_filename(key):
    i, y, n = [int(x) for x in key.split("/")]
    return "%s-%d-%05d.md" % (ISSUE_NAMES.get(i, "T%d" % i), y, n)


def write_doc_detail(key, rec):
    if not rec.get("hits"):
        return
    d = os.path.join(REPORTS_DIR, "docs")
    os.makedirs(d, exist_ok=True)
    i, y, n = rec["issue"], rec["year"], rec["num"]
    lines = ["# %s" % doc_label(key), "", "PDF: %s" % api_url(i, y, n),
             "Τίτλος (εικασία): %s" % (rec.get("title_guess") or "—"), "", DISCLAIMER, ""]
    for h in rec["hits"]:
        lines += ["## %s — %d αναφορές" % (h["id"], h["count"]), ""]
        lines.append("- λέξεις-κλειδιά κοντά: %s" % (", ".join(h["keywords"]) or "—"))
        lines.append("- αριθμοί άρθρων στο κοντινό κείμενο (ΟΧΙ απαραίτητα τα τροποποιούμενα): %s" % (", ".join(h["articles_near"]) or "—"))
        if "watched_articles_near" in h:
            lines.append("- watchlist άρθρα που εμφανίζονται κοντά: %s" % (", ".join(h["watched_articles_near"]) or "κανένα"))
        lines.append("")
        for s in h["snippets"]:
            lines.append("> …%s…" % s)
            lines.append("")
    with open(os.path.join(d, doc_filename(key)), "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))


def sort_key(k):
    i, y, n = [int(x) for x in k.split("/")]
    return (y, i, n)


def write_reports(wl, st, new_keys, errors, warnings, f):
    os.makedirs(REPORTS_DIR, exist_ok=True)
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    reviewed = load_reviewed()
    new_sorted = sorted(new_keys, key=sort_key)
    new_hit = [k for k in new_sorted if st["docs"][k].get("hits")]
    new_notext = [k for k in new_sorted if not st["docs"][k].get("text_ok")]

    for k in new_sorted:
        write_doc_detail(k, st["docs"][k])

    L = ["# Αναφορά ελέγχου ΦΕΚ — %s" % now, "", DISCLAIMER, ""]
    L.append("## Σύνοψη")
    L.append("- Νέα ΦΕΚ που σαρώθηκαν: **%d** (με αναφορά σε watchlist: **%d**, χωρίς δυνατότητα ελέγχου: **%d**)" % (len(new_sorted), len(new_hit), len(new_notext)))
    L.append("- Αιτήματα δικτύου: %d" % f.requests)
    for skey, s in sorted(st["streams"].items()):
        i, y = skey.split("/")
        L.append("- Τεύχος %s %s: τελευταίο επιτυχές ΦΕΚ = **%s**" % (ISSUE_NAMES.get(int(i), i), y, s["last_ok"]))
    L.append("- Ελέγχονται: %s" % ", ".join(s["id"] for s in wl["_sources"]))
    L.append("")
    if errors:
        L += ["## ΣΦΑΛΜΑΤΑ (τίποτα από αυτά δεν έχει ελεγχθεί)", ""] + ["- " + e for e in errors] + [""]
    if warnings:
        L += ["## ΠΡΟΕΙΔΟΠΟΙΗΣΕΙΣ", ""] + ["- " + w for w in warnings] + [""]
    if new_notext:
        L += ["## ΔΕΝ ΕΛΕΓΧΘΗΚΑΝ (χωρίς αξιόπιστο κείμενο)", ""]
        for k in new_notext:
            r = st["docs"][k]
            L.append("- %s — %s — %s" % (doc_label(k), r.get("note", ""), api_url(r["issue"], r["year"], r["num"])))
        L.append("")
    if new_hit:
        L += ["## Νέες αναφορές σε watchlist", "",
              "| ΦΕΚ | Στοιχείο | Αναφορές | Λέξεις-κλειδιά κοντά | Άρθρα κοντά | Watchlist άρθρα κοντά | PDF |",
              "|---|---|---|---|---|---|---|"]
        for k in new_hit:
            r = st["docs"][k]
            for h in r["hits"]:
                L.append("| %s | %s | %d | %s | %s | %s | %s |" % (
                    doc_label(k), h["id"], h["count"],
                    ", ".join(h["keywords"]) or "—",
                    ", ".join(h["articles_near"][:12]) or "—",
                    ", ".join(h.get("watched_articles_near", [])) or "—",
                    "[PDF](%s)" % api_url(r["issue"], r["year"], r["num"])))
        L.append("")
        L.append("Αποσπάσματα κειμένου ανά ΦΕΚ: φάκελος `reports/docs/`.")
    else:
        L.append("## Νέες αναφορές σε watchlist\n\nΚαμία.")
    body = "\n".join(L) + "\n"
    with open(os.path.join(REPORTS_DIR, "latest.md"), "w", encoding="utf-8") as fh:
        fh.write(body)

    # σωρευτικό ευρετήριο
    I = ["# Σωρευτικό ευρετήριο αναφορών (ενημερώνεται σε κάθε εκτέλεση)", "", DISCLAIMER, "",
         "Στήλη «Κατάσταση»: ΑΝΕΛΕΓΚΤΟ μέχρι να προσθέσεις το κλειδί (π.χ. `1/2026/9`) στο `state/reviewed.txt`.", ""]
    for src in wl["_sources"]:
        rows = []
        for k, r in st["docs"].items():
            for h in r.get("hits", []):
                if h["id"] == src["id"]:
                    rows.append((k, r, h))
        I.append("## %s — %d ΦΕΚ" % (src["id"], len(rows)))
        I.append("")
        if rows:
            I += ["| ΦΕΚ | Αναφορές | Λέξεις-κλειδιά | Κατάσταση | Λεπτομέρειες |", "|---|---|---|---|---|"]
            for k, r, h in sorted(rows, key=lambda x: sort_key(x[0]), reverse=True):
                I.append("| %s | %d | %s | %s | [docs/%s](docs/%s) |" % (
                    doc_label(k), h["count"], ", ".join(h["keywords"]) or "—",
                    "ελέγχθηκε" if k in reviewed else "ΑΝΕΛΕΓΚΤΟ",
                    doc_filename(k), doc_filename(k)))
        else:
            I.append("Καμία αναφορά μέχρι στιγμής.")
        I.append("")
    notext = [(k, r) for k, r in st["docs"].items() if not r.get("text_ok")]
    I.append("## ΦΕΚ που δεν μπόρεσαν να ελεγχθούν (%d)" % len(notext))
    I.append("")
    for k, r in sorted(notext, key=lambda x: sort_key(x[0]), reverse=True):
        I.append("- %s — %s — %s" % (doc_label(k), "ελέγχθηκε" if k in reviewed else "ΑΝΕΛΕΓΚΤΟ", r.get("note", "")))
    I.append("")
    if st["missing"]:
        I.append("## Αριθμοί ΦΕΚ που λείπουν (404 ενώ υπάρχουν μεταγενέστερα)")
        I.append("")
        for k in st["missing"]:
            I.append("- %s" % doc_label(k))
    with open(os.path.join(REPORTS_DIR, "index.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(I) + "\n")

    if new_hit or new_notext or errors or warnings:
        with open(NOTIFY_FLAG, "w", encoding="utf-8") as fh:
            fh.write(now)
    elif os.path.exists(NOTIFY_FLAG):
        os.remove(NOTIFY_FLAG)

    # περίληψη και στο GitHub Actions summary
    summ = os.environ.get("GITHUB_STEP_SUMMARY")
    if summ:
        with open(summ, "a", encoding="utf-8") as fh:
            fh.write(body)
    print(body)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="έλεγχος ενός ΦΕΚ, μορφή τεύχος/έτος/αριθμός, π.χ. 1/2026/9")
    args = ap.parse_args()
    if os.path.exists(NOTIFY_FLAG):
        os.remove(NOTIFY_FLAG)
    sys.exit(run(args))


if __name__ == "__main__":
    main()
