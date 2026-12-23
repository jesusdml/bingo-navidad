# El bingo de Navidad 🎄

Bingo español de 90 bolas con un locutor que canta los números en voz alta. Para jugar en familia con cartones de papel: el programa hace de bombo, de locutor y de comprobador.

**[Jugar ahora en el navegador](https://jesusdml.github.io/bingo-navidad/)**

![Partida en marcha](capturas/2-partida.png)

## Qué hace

- Canta los números con voz en español de España, de locutor o de locutora.
- Repite cifra a cifra los que se confunden: «sesenta y seis, seis, seis». De serie, los 60 y los 70; se eligen en Ajustes.
- Calcula los premios con el precio del cartón y los cartones vendidos: 10 % a la línea y 90 % al bingo, o lo que decidáis.
- Comprueba la línea y el bingo metiendo los números del cartón, y reparte si hay varios ganadores.
- Se puede jugar sin línea. En ese caso su parte se suma al bingo.
- Guarda la partida tras cada bola, por si se cierra el navegador.
- Chascarrillo opcional para cada número (Ajustes, «Chascarrillos»).

![Comprobar una línea](capturas/3-comprobar-linea.png)

## Jugar sin internet

Para Linux x86-64. Baja [`bingo-navidad.zip`](https://github.com/jesusdml/bingo-navidad/releases/latest/download/bingo-navidad.zip), descomprímelo y, dentro de la carpeta:

    bash jugar.sh

Abre http://localhost:8025. Usa Docker si lo hay y, si no, arranca el ejecutable directamente. Para pararlo, `bash parar.sh`.

En Windows o Mac, abre `web/index.html` con doble clic.

## Teclas

| Tecla | Qué hace |
|---|---|
| L | Han cantado línea |
| B | Han cantado bingo |
| Espacio | Pausa / seguir |
| R | Repite el último número, siempre cifra a cifra |
| N | Siguiente bola sin esperar |
| + / − | Velocidad |
| A | Ajustes |

Al comprobar, teclea los números con dos cifras y seguidos (01, 20, 89), sin Intro entre medias. Esc es falsa alarma.

## Desde el código

`bash jugar.sh` también funciona en el repositorio clonado: compila con Docker (la primera vez descarga la imagen de Go) o con Go si lo tienes. `bash empaquetar.sh` genera el zip.

Los textos del locutor están en `herramientas/frases.py`; `generar_voz.py` graba los audios y `afinar_voz.py` repite cada número hasta que un reconocedor de voz lo entiende.

## Licencias

- **Código:** MIT.
- **Voces** (`web/audio`), generadas con modelos [Piper](https://github.com/rhasspy/piper) y fuera de la licencia MIT:
  - Locutor, *davefx*: datos CC0, de Nabu Casa.
  - Locutora, *sharvard*: datos [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [Universidad de Edimburgo](https://datashare.ed.ac.uk/handle/10283/574).
  - Ambos modelos parten de la voz *lessac*, que tiene su propia licencia. Revísala antes de darles un uso comercial.
- **Tipografías:** Lilita One y Figtree, SIL OFL 1.1 (textos en `web/fuentes`).
- **Melodías:** tradicionales.

Hecho con ayuda de Claude.
