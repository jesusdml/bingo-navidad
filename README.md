# El bingo de Navidad 🎄

Bingo español de 90 bolas con un locutor que canta los números en voz alta. Hace de bombo, de locutor, de cajero y de comprobador, y reparte cartones para el móvil o para imprimir.

**[Jugar ahora](https://jesusdml.github.io/bingo-navidad/)** · **[Coger un cartón](https://jesusdml.github.io/bingo-navidad/carton)**

Gratis, sin anuncios, sin registro y sin instalar nada.

![Partida en marcha](capturas/2-partida.png)

## Cómo se juega

1. Abre el bingo en un portátil, una tablet o la tele, y sube el volumen.
2. Pulsa «Cartones»: cada jugador escanea el código QR con el móvil y elige los suyos. Si preferís papel, ahí mismo se imprimen.
3. Pon el precio del cartón y cuántos se han vendido, y empieza la partida.
4. Cuando alguien cante, pulsa **L** (línea) o **B** (bingo) y teclea su número de serie. El bingo dice si es correcto y cuánto se lleva.

## Qué hace

- Canta los números con voz en español de España, de locutor o de locutora, a la velocidad que quieras.
- Repite cifra a cifra los que se confunden: «sesenta y seis, seis, seis». De serie, los 60 y los 70; se eligen en Ajustes.
- Calcula los premios: 10 % a la línea y 90 % al bingo, o lo que decidáis. Se puede jugar sin línea, y entonces su parte se suma al bingo.
- Comprueba la línea y el bingo por número de serie o metiendo los números del cartón, y reparte si hay varios ganadores.
- Guarda la partida tras cada bola, por si se cierra el navegador.
- Chascarrillo opcional para cada número (Ajustes, «Chascarrillos»).

![Línea comprobada por número de serie](capturas/3-comprobar-linea.png)

## Edición Nochevieja

Del 27 de diciembre al 2 de enero el bingo se viste de Nochevieja: Puerta del Sol con el reloj en hora, uvas en vez de bolas y propósitos de año nuevo poco fiables. Los números del 1 al 12 son las uvas de la suerte y salen con su campanada. También se pueden ensayar las doce uvas y poner una canción original.

La edición se cambia en Ajustes, o añadiendo `?tema=nochevieja` o `?tema=navidad` a la dirección.

![Edición Nochevieja](capturas/9-nochevieja.png)

## Los cartones

<img src="capturas/6-elegir-cartones.png" alt="Elegir cartones en el móvil" width="260"> <img src="capturas/7-carton-movil.png" alt="Cartones tachados en el móvil" width="260"> <img src="capturas/8-serie-papel.png" alt="Hoja impresa con una serie de seis cartones" width="390">

- **En el móvil:** en [/carton](https://jesusdml.github.io/bingo-navidad/carton) se cogen de uno a seis cartones al azar, o una serie, y se tachan con el dedo. Avisa al completar línea o bingo. Al terminar la partida se pueden limpiar y conservar, o cambiar por otros.
- **Un cartón concreto:** se añade el número de serie a la dirección, como en [/carton334848](https://jesusdml.github.io/bingo-navidad/carton334848).
- **En papel:** «Cartones» y luego «Preparar cartones». Salen sueltos (cuatro por hoja) o en series de seis (una por hoja), con número de serie y QR.

Una **serie** son seis cartones que llevan entre todos los 90 números, sin repetir ninguno.

### Cómo funciona el número de serie

El número de serie (del 000001 al 999999) genera el cartón con una fórmula. Por eso el mismo número da el mismo cartón en el móvil, en papel y en un portátil sin internet, y no hacen falta servidor ni base de datos. Cada seis números seguidos (1 a 6, 7 a 12…) forman una serie.

El bingo no sabe qué cartones se han vendido. Si hay dinero de por medio, apunta las series al cobrar.

## Jugar sin internet

Para Linux x86-64. Baja [`bingo-navidad.zip`](https://github.com/jesusdml/bingo-navidad/releases/latest/download/bingo-navidad.zip), descomprímelo y, dentro de la carpeta:

    bash jugar.sh

Abre http://localhost:8025. Usa Docker si lo hay y, si no, arranca el ejecutable directamente. Para pararlo, `bash parar.sh`.

Los cartones se comprueban y se imprimen sin conexión. Los del móvil sí necesitan internet para abrirse, porque el QR lleva a la web pública.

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
| S | Al comprobar, cambia entre número de serie y números del cartón |

Para comprobar por números, tecléalos con dos cifras y seguidos (01, 20, 89), sin Intro entre medias. Esc es falsa alarma.

## Desde el código

`bash jugar.sh` también funciona en el repositorio clonado: compila con Docker (la primera vez descarga la imagen de Go) o con Go si lo tienes. `bash empaquetar.sh` genera el zip.

Dos avisos si tocas el código:

- La fórmula de los cartones (`seis` en `web/logica.js`) no se debe cambiar: los cartones ya repartidos dejarían de coincidir.
- Al cambiar un `.js` o un `.css`, sube el `?v=` de los HTML de `web/` para que nadie se quede con el archivo antiguo guardado en el navegador.

Los textos del locutor están en `herramientas/frases.py`; `generar_voz.py` graba los audios y `afinar_voz.py` repite cada número hasta que un reconocedor de voz lo entiende. `musica_nochevieja.py` compone y sintetiza la música de Nochevieja.

## Licencias

- **Código:** MIT.
- **Voces** (`web/audio`), generadas con modelos [Piper](https://github.com/rhasspy/piper) y fuera de la licencia MIT:
  - Locutor, *davefx*: datos CC0, de Nabu Casa.
  - Locutora, *sharvard*: datos [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [Universidad de Edimburgo](https://datashare.ed.ac.uk/handle/10283/574).
  - Ambos modelos parten de la voz *lessac*, que tiene su propia licencia. Revísala antes de darles un uso comercial.
- **Tipografías:** Lilita One y Figtree, SIL OFL 1.1 (textos en `web/fuentes`).
- **Códigos QR:** [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), de Kazuhiko Arase, licencia MIT.
- **Melodías:** tradicionales en Navidad; en Nochevieja, música y letra originales (MIT, como el código).

Hecho con ayuda de Claude.
