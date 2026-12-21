#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ocr_columns.py -- OCR δίστηλων σαρωμένων ΦΕΚ ΜΕ ΞΕΧΩΡΙΣΤΕΣ ΣΤΗΛΕΣ. ΔΕΝ γράφει σε καμία βάση.

Γιατί: αν δώσεις ολόκληρη τη σελίδα στο tesseract, διαβάζει οριζόντια και ανακατεύει τις στήλες.
Εδώ: (1) ισιώνει ελαφρά κλίση, (2) βρίσκει την κάθετη αυλάκωση (gutter), (3) κόβει τη σελίδα σε ζώνες:
  - ζώνες ΠΑΝΩ ΑΠΟ ΟΛΟ το πλάτος (τίτλοι/πίνακες που περνούν πάνω από την αυλάκωση) -> ως έχουν,
  - δίστηλες ζώνες -> διαβάζεται ΠΡΩΤΑ ολόκληρη η αριστερή στήλη, ΜΕΤΑ ολόκληρη η δεξιά,
(4) γράφει ΑΝΕΠΙΒΕΒΑΙΩΤΟ κείμενο + εικόνα κάθε ζώνης δίπλα-δίπλα για ανάγνωση από άνθρωπο,
σημαίνοντας λέξεις με χαμηλή βεβαιότητα και ελέγχοντας τη σειρά αρίθμησης των άρθρων.

Έξοδος (στο --out):  <όνομα>.UNVERIFIED.md   review.md   stats.json   crops/*.jpg
Το OCR ΔΕΝ είναι επαληθευμένο κείμενο. Ο κανόνας «διαβάζεται ολόκληρο και ελέγχεται» ισχύει πάντα.
Εξαρτήσεις: pdftoppm (poppler-utils), tesseract + ell, pip: pillow numpy
"""
import argparse
import csv
import io
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

DPI = 300


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, **kw)
    if r.returncode != 0:
        raise SystemExit("Απέτυχε η εντολή %s\n%s" % (
            " ".join(cmd[:3]), r.stderr.decode("utf-8", "replace")[:500]))
    return r


def render_pages(pdf, workdir, first, last):
    cmd = ["pdftoppm", "-r", str(DPI), "-gray", "-png"]
    if first:
        cmd += ["-f", str(first)]
    if last:
        cmd += ["-l", str(last)]
    run(cmd + [pdf, os.path.join(workdir, "pg")])
    files = sorted(f for f in os.listdir(workdir)
                   if f.startswith("pg") and f.endswith(".png"))
    return [os.path.join(workdir, f) for f in files]


def binarize(img):
    a = np.asarray(img, dtype=np.uint8)
    lo, hi = np.percentile(a, 2), np.percentile(a, 98)
    if hi - lo < 30:
        return np.zeros_like(a, dtype=bool)
    thr = lo + 0.55 * (hi - lo)
    return a < thr  # True = μελάνι


def estimate_skew(ink):
    """Γωνία (μοίρες) που μεγιστοποιεί την αντίθεση των οριζόντιων γραμμών. Σε μικρογραφία."""
    h, w = ink.shape
    small = Image.fromarray((ink * 255).astype(np.uint8)).resize(
        (max(1, w // 4), max(1, h // 4)), Image.BILINEAR)
    best, best_a = -1, 0.0
    for ang in np.arange(-2.0, 2.01, 0.25):
        r = np.asarray(small.rotate(ang, resample=Image.BILINEAR, fillcolor=0),
                       dtype=np.float32)
        proj = r.sum(axis=1)
        score = float(np.var(proj))
        if score > best:
            best, best_a = score, float(ang)
    return best_a


def find_gutter(ink):
    """Επιστρέφει (x_αριστερά, x_δεξιά) της αυλάκωσης ή None.

    Ψηφοφορία ανά οριζόντια λωρίδα: η αυλάκωση είναι η φαρδιά περιοχή που είναι άδεια
    στις περισσότερες λωρίδες. Έτσι οι τίτλοι που περνούν πάνω από την αυλάκωση δεν την
    «καλύπτουν». Αγνοεί λεπτή κάθετη γραμμή-διαχωριστικό.
    """
    h, w = ink.shape
    top, bot = int(h * 0.05), int(h * 0.95)
    body = ink[top:bot].copy()
    colfrac = body.mean(axis=0)
    content_rows = body.any(axis=1)
    if content_rows.any():
        colfrac = body[content_rows].mean(axis=0)
    body[:, colfrac > 0.55] = False  # κάθετη γραμμή (rule) ανάμεσα στις στήλες
    strip = 150
    lo, hi = int(w * 0.30), int(w * 0.70)
    votes = np.zeros(w, dtype=np.int32)
    n = 0
    for y in range(0, body.shape[0] - strip + 1, strip // 2):
        sl = body[y:y + strip]
        if sl[:, : w // 2].sum() < 400 or sl[:, w // 2:].sum() < 400:
            continue  # λωρίδα χωρίς κείμενο και στις δύο πλευρές
        n += 1
        votes += ~sl.any(axis=0)
    if n < 3:
        return None
    quiet = (votes / n) >= 0.6
    best, run_s = None, None
    for x in range(lo, hi + 2):
        q = x <= hi and quiet[x]
        if q and run_s is None:
            run_s = x
        if not q and run_s is not None:
            if best is None or (x - run_s) > (best[1] - best[0]):
                best = (run_s, x)
            run_s = None
    if best is None or (best[1] - best[0]) < w * 0.012:
        return None
    return best


def zones(ink, gutter):
    """Λίστα (y0, y1, kind) με kind 'full' ή 'two' (πάνω->κάτω)."""
    h, w = ink.shape
    g0, g1 = gutter
    rule = ink[:, g0:g1].mean(axis=0) > 0.55
    band = ink[:, g0:g1][:, ~rule] if (~rule).any() else ink[:, g0:g1]
    rows = band.any(axis=1) if band.size else np.zeros(h, dtype=bool)
    # κλείσιμο μικρών κενών ώστε μια γραμμή που περνά την αυλάκωση να γίνει ενιαία ζώνη
    close = 22
    idx = np.where(rows)[0]
    spans = []
    for y in idx:
        if spans and y - spans[-1][1] <= close:
            spans[-1][1] = y
        else:
            spans.append([y, y])
    # αγνόησε θόρυβο (πολύ λεπτές κηλίδες)
    spans = [(max(0, a - 6), min(h, b + 7)) for a, b in spans if (b - a) >= 14]
    out, cur = [], 0
    for a, b in spans:
        if a > cur:
            out.append((cur, a, "two"))
        out.append((a, b, "full"))
        cur = b
    if cur < h:
        out.append((cur, h, "two"))
    return out


def trim(ink, x0, x1, y0, y1, pad=8):
    sub = ink[y0:y1, x0:x1]
    ys = np.where(sub.any(axis=1))[0]
    xs = np.where(sub.any(axis=0))[0]
    if len(ys) == 0:
        return None
    return (max(0, x0 + xs[0] - pad), x0 + xs[-1] + pad + 1,
            max(0, y0 + ys[0] - pad), y0 + ys[-1] + pad + 1)


def ocr_image(img, psm, lang):
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, "z.png")
        img.save(p)
        r = run(["tesseract", p, "stdout", "-l", lang, "--psm", str(psm),
                 "--oem", "1", "tsv"])
        rows = list(csv.reader(io.StringIO(r.stdout.decode("utf-8", "replace")),
                               delimiter="\t", quoting=csv.QUOTE_NONE))
        if not rows:
            return [], 0
        hdr = rows[0]
        lines, order = {}, []
        words = 0
        for row in rows[1:]:
            if len(row) != len(hdr):
                continue
            d = dict(zip(hdr, row))
            if d.get("level") != "5" or not d.get("text", "").strip():
                continue
            try:
                conf = float(d["conf"])
            except (ValueError, KeyError):
                continue
            k = (d["block_num"], d["par_num"], d["line_num"])
            if k not in lines:
                lines[k] = []
                order.append(k)
            lines[k].append((d["text"], conf))
            words += 1
        return [lines[k] for k in order], words


def fmt_lines(lines, low):
    out, nlow = [], 0
    for ln in lines:
        toks = []
        for text, conf in ln:
            if conf < low:
                toks.append("[[%s]]" % text)
                nlow += 1
            else:
                toks.append(text)
        out.append(" ".join(toks))
    return "\n".join(out), nlow


ART_RX = re.compile(r"(?:^|\n)\s*(?:\[\[)?Άρθρο(?:\]\])?\s+(?:\[\[)?(\d{1,3})", re.I)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--out", required=True)
    ap.add_argument("--lang", default="ell")
    ap.add_argument("--first", type=int, default=0)
    ap.add_argument("--last", type=int, default=0)
    ap.add_argument("--low-conf", type=float, default=70.0)
    ap.add_argument("--no-deskew", action="store_true")
    a = ap.parse_args()

    name = os.path.splitext(os.path.basename(a.pdf))[0]
    crops_dir = os.path.join(a.out, "crops")
    os.makedirs(crops_dir, exist_ok=True)
    stats = {"pdf": os.path.basename(a.pdf), "pages": []}
    body_md = ["# %s — OCR ΑΝΕΠΙΒΕΒΑΙΩΤΟ" % name, "",
               "> **ΑΝΕΠΙΒΕΒΑΙΩΤΟ ΚΕΙΜΕΝΟ OCR.** Δεν επιτρέπεται να μπει στη βάση χωρίς πλήρη "
               "ανάγνωση και έλεγχο έναντι του PDF. Λέξεις με χαμηλή βεβαιότητα σημειώνονται "
               "ως [[λέξη]].", ""]
    review_md = ["# %s — φύλλο ελέγχου (εικόνα ζώνης → κείμενο)" % name, ""]
    all_text = []

    with tempfile.TemporaryDirectory() as wd:
        pages = render_pages(a.pdf, wd, a.first, a.last)
        if not pages:
            raise SystemExit("Δεν παρήχθησαν σελίδες από το PDF")
        for pi, pth in enumerate(pages, start=(a.first or 1)):
            img = Image.open(pth).convert("L")
            ink = binarize(img)
            skew = 0.0
            if not a.no_deskew and ink.any():
                skew = estimate_skew(ink)
                if abs(skew) >= 0.25:
                    img = img.rotate(skew, resample=Image.BICUBIC, fillcolor=255)
                    ink = binarize(img)
            h, w = ink.shape
            g = find_gutter(ink)
            pst = {"page": pi, "skew_deg": skew,
                   "gutter": list(map(int, g)) if g else None,
                   "zones": 0, "low_conf_words": 0, "words": 0}
            body_md += ["", "## Σελίδα %d" % pi, ""]
            review_md += ["", "## Σελίδα %d (%s)" % (
                pi, "δύο στήλες" if g else "μία στήλη")]
            if not ink.any():
                body_md.append("_(κενή σελίδα)_")
                stats["pages"].append(pst)
                continue
            zl = [(0, h, "single")] if g is None else zones(ink, g)
            zi = 0
            for (y0, y1, kind) in zl:
                if kind in ("full", "single"):
                    parts = [("Α", 0, w)]
                else:
                    gm = (g[0] + g[1]) // 2
                    parts = [("Αριστερή στήλη", 0, gm), ("Δεξιά στήλη", gm, w)]
                psm = 6
                for label, x0, x1 in parts:
                    box = trim(ink, x0, x1, y0, y1)
                    if box is None:
                        continue
                    bx0, bx1, by0, by1 = box
                    if (by1 - by0) < 18:
                        continue
                    crop = img.crop((bx0, by0, bx1, by1))
                    lines, nw = ocr_image(crop, psm, a.lang)
                    text, nlow = fmt_lines(lines, a.low_conf)
                    zi += 1
                    pst["words"] += nw
                    pst["low_conf_words"] += nlow
                    tag = label if kind == "two" else (
                        "πλήρες πλάτος" if kind == "full" else "σελίδα")
                    fn = "p%03d_z%02d.jpg" % (pi, zi)
                    small = crop.copy()
                    sc = 1100.0 / max(small.width, 1)
                    if sc < 1:
                        small = small.resize(
                            (max(1, int(small.width * sc)), max(1, int(small.height * sc))),
                            Image.LANCZOS)
                    small.save(os.path.join(crops_dir, fn), quality=55)
                    body_md += [text, ""]
                    all_text.append(text)
                    review_md += ["", "### ζώνη %d — %s%s" % (
                        zi, tag,
                        (" — %d λέξεις χαμηλής βεβαιότητας" % nlow) if nlow else ""),
                        "![](crops/%s)" % fn, "", "```", text, "```"]
            pst["zones"] = zi
            stats["pages"].append(pst)

    joined = "\n".join(all_text)
    nums = [int(x) for x in ART_RX.findall(joined)]
    seq = {"found": nums, "non_increasing": [], "gaps": []}
    for i in range(1, len(nums)):
        if nums[i] <= nums[i - 1]:
            seq["non_increasing"].append([nums[i - 1], nums[i]])
        elif nums[i] > nums[i - 1] + 1:
            seq["gaps"].append([nums[i - 1], nums[i]])
    stats["article_sequence_check"] = seq
    stats["total_words"] = sum(p["words"] for p in stats["pages"])
    stats["total_low_conf_words"] = sum(p["low_conf_words"] for p in stats["pages"])

    seq_md = ["", "## Αυτόματος έλεγχος σειράς άρθρων (μόνο ένδειξη)", "",
              "- άρθρα που βρέθηκαν με τη σειρά: %s" % (
                  ", ".join(map(str, nums)) or "κανένα"),
              "- αριθμοί που δεν αυξάνονται (πιθανό ανακάτεμα στηλών ή λάθος OCR): %s" % (
                  ", ".join("%d→%d" % tuple(x) for x in seq["non_increasing"]) or "κανένα"),
              "- άλματα στην αρίθμηση (πιθανό χαμένο άρθρο ή λάθος OCR): %s" % (
                  ", ".join("%d→%d" % tuple(x) for x in seq["gaps"]) or "κανένα")]

    with open(os.path.join(a.out, name + ".UNVERIFIED.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(body_md + seq_md) + "\n")
    with open(os.path.join(a.out, "review.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(review_md + seq_md) + "\n")
    with open(os.path.join(a.out, "stats.json"), "w", encoding="utf-8") as fh:
        json.dump(stats, fh, ensure_ascii=False, indent=1)
    print("OK: %d σελίδες, %d λέξεις, %d χαμηλής βεβαιότητας" % (
        len(stats["pages"]), stats["total_words"], stats["total_low_conf_words"]))


if __name__ == "__main__":
    main()
