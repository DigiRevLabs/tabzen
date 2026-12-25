#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-0.1.0}"
mkdir -p dist
rm -f "dist/tabzen-${VERSION}.zip"
zip -r "dist/tabzen-${VERSION}.zip" manifest.json background icons popup shared LICENSE README.md -x "*.DS_Store"
echo "Packed dist/tabzen-${VERSION}.zip"
ls -lh "dist/tabzen-${VERSION}.zip"

