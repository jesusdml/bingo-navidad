#!/usr/bin/env bash
# Prepara bingo-navidad.zip para colgarlo en Releases. Necesita Go y zip.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags "-s -w" -o bingo .
TMP=$(mktemp -d); mkdir "$TMP/bingo-navidad"
cp -r bingo web jugar.sh parar.sh Dockerfile.offline README.md LICENSE capturas "$TMP/bingo-navidad/"
printf 'web\n' > "$TMP/bingo-navidad/.dockerignore"
(cd "$TMP" && zip -qr bingo-navidad.zip bingo-navidad)
cp "$TMP/bingo-navidad.zip" .
echo "Listo: bingo-navidad.zip"
