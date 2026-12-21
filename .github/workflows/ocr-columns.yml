name: ocr-columns

on:
  workflow_dispatch:
    inputs:
      source:
        description: "PDF: διαδρομή στο repo (π.χ. scans/fek1991.pdf) ή https URL"
        required: true
      first_page:
        description: "Πρώτη σελίδα (προαιρετικό)"
        required: false
        default: ""
      last_page:
        description: "Τελευταία σελίδα (προαιρετικό)"
        required: false
        default: ""

permissions:
  contents: write

concurrency:
  group: ocr-columns
  cancel-in-progress: false

jobs:
  ocr:
    runs-on: ubuntu-latest
    timeout-minutes: 90
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: Εγκατάσταση εργαλείων
        run: |
          sudo apt-get update -qq
          sudo apt-get install -y -qq poppler-utils tesseract-ocr tesseract-ocr-ell
          pip install pillow numpy
          tesseract --list-langs

      - name: OCR ανά στήλη
        env:
          SRC: ${{ inputs.source }}
          FIRST: ${{ inputs.first_page }}
          LAST: ${{ inputs.last_page }}
        run: |
          set -euo pipefail
          case "$SRC" in
            http://*|https://*) curl -L --fail --retry 3 -o input.pdf "$SRC" ;;
            *) test -f "$SRC" || { echo "ΣΦΑΛΜΑ: δεν υπάρχει το αρχείο $SRC στο repo"; exit 1; }; cp "$SRC" input.pdf ;;
          esac
          head -c 4 input.pdf | grep -q '%PDF' || { echo "ΣΦΑΛΜΑ: το αρχείο δεν είναι PDF"; exit 1; }
          NAME=$(basename "$SRC" | sed 's/\.[Pp][Dd][Ff]$//' | tr -c 'A-Za-z0-9_\n-' '_')
          OUT="ocr_out/$NAME"
          rm -rf "$OUT"
          ARGS=()
          if [[ "$FIRST" =~ ^[0-9]+$ ]]; then ARGS+=(--first "$FIRST"); fi
          if [[ "$LAST" =~ ^[0-9]+$ ]]; then ARGS+=(--last "$LAST"); fi
          python3 tools/ocr_columns.py input.pdf --out "$OUT" "${ARGS[@]}"
          echo "OUT=$OUT" >> "$GITHUB_ENV"
          { echo "OCR ολοκληρώθηκε: $OUT"; echo; echo "ΑΝΕΠΙΒΕΒΑΙΩΤΟ κείμενο — άνοιξε review.md"; } >> "$GITHUB_STEP_SUMMARY"

      - name: Αποθήκευση αποτελεσμάτων
        run: |
          git config user.name "ocr-columns"
          git config user.email "ocr-columns@users.noreply.github.com"
          git add "$OUT"
          if ! git diff --cached --quiet; then
            git commit -m "ocr-columns: $OUT (ΑΝΕΠΙΒΕΒΑΙΩΤΟ)"
            git pull --rebase --autostash
            git push
          fi
