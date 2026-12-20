#!/bin/bash
cd "$(dirname "$0")/.." || exit 1
REPORT="REPORTS/LATEST-COMMAND-REPORT.txt"
{
echo "===== PROJECT REPORT ====="
date
echo
echo "===== GIT REMOTE ====="
git remote -v
echo
echo "===== GIT BRANCH ====="
git branch --show-current
echo
echo "===== GIT STATUS ====="
git status --short
echo
echo "===== RECENT COMMITS ====="
git log -5 --oneline
echo
echo "===== PROFILE VALIDATION ====="
python3 scripts/validate-profile.py 2>&1
echo
echo "===== PYTHON SYNTAX ====="
python3 -m py_compile scripts/build-site.py 2>&1
echo
echo "===== FUNCTION DEPENDENCIES ====="
(cd functions && npm ls --depth=0) 2>&1
echo
echo "===== FUNCTION SYNTAX ====="
node --check functions/index.js 2>&1
echo
echo "===== FRONTEND JS SYNTAX ====="
for f in src/js/*.js; do
echo "--- $f"
node --check "$f" 2>&1
done
echo
echo "===== FIREBASE CONFIG ====="
cat firebase.json
echo
echo "===== FUNCTION PACKAGE ====="
cat functions/package.json
echo
echo "===== BUILD OUTPUT ====="
find dist -maxdepth 2 -type f
echo
echo "===== REPORT COMPLETE ====="
} > "$REPORT" 2>&1
echo "REPORT CREATED: $REPORT"
wc -l -c "$REPORT"
