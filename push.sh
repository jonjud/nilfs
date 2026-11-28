#!/usr/bin/env bash
# รันในโฟลเดอร์นี้: ./push.sh
set -e
git init -b main
git remote add origin https://github.com/jonjud/nilfs.git
git fetch origin main && git reset --soft origin/main || true
git add -A
git commit -m "feat: initial NILFS scaffold (spec, conformance suite, JS + Python reference cores)"
git push -u origin main
