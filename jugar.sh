#!/usr/bin/env bash
# Arranca el bingo y abre el navegador.
# Con el ejecutable ya hecho (zip de Releases) no necesita internet.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
URL=http://localhost:8025
if [ -f bingo ]; then chmod +x bingo; RECETA=Dockerfile.offline; else RECETA=Dockerfile; fi

DOCKER=""
if command -v docker >/dev/null; then
  if docker info >/dev/null 2>&1; then DOCKER="docker"
  else echo "Docker necesita permisos; puede que te pida la contraseña."
       if sudo docker info >/dev/null 2>&1; then DOCKER="sudo docker"; fi
  fi
fi

if [ -n "$DOCKER" ]; then
  $DOCKER build -q -f "$RECETA" -t bingo-navidad . >/dev/null
  $DOCKER rm -f bingo-navidad >/dev/null 2>&1 || true
  $DOCKER run -d --name bingo-navidad --read-only --cap-drop ALL \
    --security-opt no-new-privileges -p 127.0.0.1:8025:8025 bingo-navidad >/dev/null
  echo "Bingo en marcha (contenedor bingo-navidad): $URL"
  echo "Para pararlo: ./parar.sh"
else
  echo "Aquí no hay Docker disponible: arranco el bingo directamente."
  if [ ! -f bingo ]; then
    if command -v go >/dev/null; then CGO_ENABLED=0 go build -o bingo .
    else echo "Falta el ejecutable. Baja el zip de Releases, o abre web/index.html con doble clic."; exit 1; fi
  fi
  nohup ./bingo >/tmp/bingo-navidad.log 2>&1 &
  echo $! > /tmp/bingo-navidad.pid
  echo "Bingo en marcha: $URL   Para pararlo: ./parar.sh"
fi
sleep 1
xdg-open "$URL" >/dev/null 2>&1 || echo "Abre $URL en el navegador."
