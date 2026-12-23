#!/usr/bin/env bash
# Para el bingo, tanto si va en contenedor como suelto.
if [ -f /tmp/bingo-navidad.pid ]; then
  PID=$(cat /tmp/bingo-navidad.pid)
  [ "$(cat "/proc/$PID/comm" 2>/dev/null)" = "bingo" ] && kill "$PID"
  rm -f /tmp/bingo-navidad.pid
elif command -v docker >/dev/null; then
  if docker info >/dev/null 2>&1; then docker rm -f bingo-navidad >/dev/null
  else sudo docker rm -f bingo-navidad >/dev/null; fi
fi
echo "Bingo parado. ¡Felices fiestas!"
