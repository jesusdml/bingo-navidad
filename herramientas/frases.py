# Textos del locutor. Regla de oro: un chascarrillo nunca nombra OTRO número,
# para que nadie tache lo que no es.
UNI = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"]
ESP = {10: "diez", 11: "once", 12: "doce", 13: "trece", 14: "catorce", 15: "quince",
       16: "dieciséis", 17: "diecisiete", 18: "dieciocho", 19: "diecinueve", 20: "veinte",
       21: "veintiuno", 22: "veintidós", 23: "veintitrés", 24: "veinticuatro",
       25: "veinticinco", 26: "veintiséis", 27: "veintisiete", 28: "veintiocho", 29: "veintinueve"}
DEC = {3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa"}
CIF = ["cero"] + UNI[1:]


def palabra(n):
    if n < 10:
        return UNI[n]
    if n in ESP:
        return ESP[n]
    d, u = divmod(n, 10)
    return DEC[d] + (" y " + UNI[u] if u else "")


CHISTES = {
    1: "El más solo de la mesa. Que alguien le ponga un polvorón.",
    2: "El patito, que hoy viene sin pareja.",
    3: "Los Reyes Magos. Y sin aparcamiento para los camellos.",
    4: "Las patas de la mesa, que hoy aguantan lo suyo.",
    5: "Los dedos de la mano que va a por otro langostino.",
    6: "De enero: Reyes, roscón, y a mí me toca el haba.",
    7: "El número de la suerte. O eso dice mi cuñado.",
    8: "Un muñeco de nieve sin zanahoria.",
    9: "Los renos del trineo. Y todos quieren pasar la ITV.",
    10: "Como la nota de la abuela en croquetas.",
    11: "Los palillos. Los de pinchar el queso.",
    12: "Las uvas. Mastiquen, por favor, mastiquen.",
    13: "¡Mal fario! Tiren sal, pero no en la sopa.",
    14: "La cuesta de enero ya se ve desde aquí.",
    15: "¡La niña bonita! Y ha venido con la pandereta.",
    16: "Dulce como el mazapán que nadie se atreve a empezar.",
    17: "Las veces que mi madre ha dicho: come, que no has comido nada.",
    18: "Ya puede conducir el trineo.",
    19: "Casi, casi. Como el pavo, que le falta un poquito.",
    20: "Los grados que marca el brasero en los pies.",
    21: "El que se ha sentado en la silla coja.",
    22: "¡Los dos patitos! Y el día del Gordo. Aquí seguimos sin que nos toque.",
    23: "De diciembre. Y los regalos, sin comprar.",
    24: "¡Nochebuena! Saquen el zambomba, digo, la zambomba.",
    25: "¡Navidad! Fun, fun, fun.",
    26: "Día oficial de comer sobras.",
    27: "Vaya tela, vaya telita, y vaya mantel de Navidad.",
    28: "¡Los Santos Inocentes! Pero este número es de verdad, ¿eh?",
    29: "El gimnasio ya nos está llamando. No lo cojan.",
    30: "Ensayo general de las campanadas.",
    31: "¡Nochevieja! ¿Quién tiene el cava?",
    32: "Los dientes. Hasta que llega el turrón duro.",
    33: "La edad de Cristo. Que por cierto, cumple estos días.",
    34: "Por ahí resopla el del segundo plato de caldereta.",
    35: "Ese polvorón, con agua, que nos conocemos.",
    36: "La talla de antes de las fiestas.",
    37: "Fiebre no es, es el brasero.",
    38: "La talla de Papá Noel. Pero del zapato izquierdo.",
    39: "Los que tiene mi prima desde hace un montón de años.",
    40: "Los principales villancicos, sin parar, desde noviembre.",
    41: "El pie de San José. Y venga a andar hasta Belén.",
    42: "La respuesta a todo, menos a quién friega.",
    43: "Shhh, que el abuelo está echando una cabezadita.",
    44: "¡Las sillitas! Traigan más, que ha venido el primo.",
    45: "Revoluciones por minuto: el disco de villancicos de la tía.",
    46: "La talla de pantalón después de Reyes.",
    47: "Beben y beben, y vuelven a beber. Los peces, digo.",
    48: "Horas lleva la abuela en la cocina.",
    49: "A puntito de cambiar de década, como el jersey del tío.",
    50: "¡Bodas de oro! Que se besen.",
    51: "El licor de hierbas ya va haciendo su trabajo.",
    52: "Las semanas del año. Y las de dieta, ninguna.",
    53: "¿Quién se ha comido el niño Jesús de mazapán?",
    54: "¡Ay, qué calor! Esto es el anís.",
    55: "Los civiles. Escondan el orujo.",
    56: "Hacia Belén va una burra, rin, rin.",
    57: "Se busca dueño del Seat mal aparcado en la plaza.",
    58: "Buen número. No tengo nada malo que decir de él.",
    59: "El minuto antes de las campanadas. ¡Que no son los cuartos!",
    60: "¡Un minuto entero sin que hable mi cuñado! Récord.",
    61: "El que ha traído los langostinos buenos. Un aplauso.",
    62: "El que está mirando el cartón de al lado. Te he visto.",
    63: "Ande, ande, ande, la marimorena.",
    64: "Se ruega no usar garbanzos cocidos para tapar.",
    65: "¡A jubilarse! Aunque Papá Noel sigue cotizando.",
    66: "La ruta. Pero en trineo.",
    67: "Campana sobre campana, y sobre campana, resaca.",
    68: "Año revolucionario. Como la sobremesa.",
    69: "Sin comentarios, que hay niños delante.",
    70: "Kilos de turrón, y no ha sobrado nada.",
    71: "Este ya ha repetido postre.",
    72: "Quien se levante, que traiga hielo.",
    73: "El que canta de oído, y muy lejos de la oreja.",
    74: "Este año el amigo invisible se ha hecho invisible de verdad.",
    75: "¡Bodas de diamante! O de turrón, que es igual de duro.",
    76: "Los trombones. Y ninguno afinado.",
    77: "¡Las banderas! O los bastones de caramelo.",
    78: "Ese disco también lo tiene la tía.",
    79: "Que no se me duerma nadie en la fila de atrás.",
    80: "La vuelta al mundo en días. Papá Noel la hace en una noche.",
    81: "Alguien ha dejado los calcetines en la chimenea, y no son de regalo.",
    82: "¡Naranjito! Quien se acuerde, que no diga su edad.",
    83: "Me dicen que queda roscón. Repito: queda roscón.",
    84: "Los años de la vajilla buena. Cuidado con ella.",
    85: "Que levante la mano quien solo necesite uno. Mentirosos.",
    86: "El que va sin gafas y lo tacha todo.",
    87: "Pero mira cómo beben los del fondo.",
    88: "¡Las mamellas! O dos muñecos de nieve, según se mire.",
    89: "A las puertas del abuelo.",
    90: "¡El abuelo! Despiértenlo, que ha salido lo suyo.",
}

FRASES = {
    "bienvenida1": "¡Buenas noches! Bienvenidos al gran bingo de Navidad. Preparen los cartones, y que nadie toque el turrón hasta que yo lo diga.",
    "bienvenida2": "¡Atención, familia! Empieza el bingo de Navidad. Cartones en la mesa, móviles en silencio, y cuñados, también en silencio.",
    "bienvenida3": "¡Hola, hola, hola! Que suene la zambomba, que esto empieza. Mucha suerte a todos, menos al que ganó el año pasado.",
    "premiolinea": "El premio de la línea es de",
    "premiobingo": "El premio del bingo es de",
    "sinlinea": "En esta partida no hay línea. ¡Vamos directos a bingo!",
    "comenzamos": "¡Comenzamos!",
    "hanlinea": "¡Han cantado línea! Comprobamos.",
    "hanbingo": "¡Han cantado bingo! Comprobamos.",
    "lineaok1": "¡La línea es correcta! Enhorabuena. Ya hay para polvorones.",
    "lineaok2": "¡La línea es buena! Un aplauso, y un poquito de envidia.",
    "lineano1": "La línea no es correcta. Menos anís, y más atención. Continuamos.",
    "lineano2": "Pues no, esa línea no es correcta. Carbón para esa mesa. Continuamos.",
    "bingook1": "¡El bingo es correcto! ¡Enhorabuena! Suelten el confeti, y escondan la cartera.",
    "bingook2": "¡Bingo correcto! ¡Feliz Navidad! La próxima ronda la paga esa mesa.",
    "bingono1": "El bingo no es correcto. ¡Uy, qué bochorno! Que nadie rompa los cartones. Continuamos.",
    "bingono2": "Pues no hay bingo. A ese cartón le faltan números, y al jugador, gafas. Continuamos.",
    "seguimos": "Ha sido una falsa alarma. Continuamos.",
    "parabingo": "¡Continuamos para bingo!",
    "lineaya": "La línea ya está cantada. Ahora, a por el bingo.",
    "ultima": "Y no quedan más bolas. O alguien se ha dormido, o alguien no lo ha cantado.",
    "pausa": "Hacemos una pausa. Aprovechen para rellenar la copa.",
    "volvemos": "¡Volvemos! Sigan atentos.",
    "acada": "Hay varios ganadores. A cada uno le tocan",
}

# ---------- Edición Nochevieja ----------
# Propósitos sueltos, no van atados a ningún número. Misma regla: nunca nombran cifras.
_P = """ponerse a dieta. Pero no mucho.
apuntarse al gimnasio. Ir ya se verá.
beber más agua. Con gas, con hielo y con ginebra no cuenta.
ahorrar. A partir del mes que viene.
madrugar. Los domingos, para ir al baño y volver.
aprender inglés. Igual que el año pasado. Y que el anterior.
llamar más a la familia. Aunque sea para preguntar qué hay de comer.
leer más. Los ingredientes del turrón ya cuentan.
dejar de discutir con el cuñado. Que empiece él.
comer más verdura. La aceituna del vermú es verdura.
no comprar tonterías. En cuanto acaben las rebajas.
ordenar el trastero. Cerrando la puerta y sin mirar.
usar menos el móvil. Avísenme por el móvil.
salir a correr. Si se escapa el autobús.
cantar bingo. Aunque sea en la ducha.
llegar puntual. Cinco minutitos arriba, cinco minutitos abajo.
cocinar en casa. Poner la mesa es cocinar.
hacer la cama. O al menos, no deshacerla.
quitar el árbol antes de Semana Santa.
devolver el táper a mi madre. Los táperes. Todos.
ser más paciente. Pero ya, ¿eh?
no repetir postre. Llamarlo segundo plato.
ir andando a los sitios. Al sofá, por ejemplo.
decir que no. A todo, menos al jamón.
no hablar del tiempo en el ascensor. Parece que refresca.
tener la casa recogida. El día que no venga nadie.
contestar los mensajes. Los de este verano primero.
hacer yoga. La postura del perro tumbado ya la domino.
no enfadarse jugando a las cartas. Que las repartan bien.
gastar menos en lotería. En cuanto toque.
dormir ocho horas. Repartidas en la siesta.
no poner la calefacción. Hasta que se entere la abuela.
revisar la caducidad de las especias. Alguna vino con la casa.
escuchar más. ¿Cómo dices?
bailar más. Los hombros también son baile.
no llorar con los anuncios. Este año no me pillan.
ser mejor persona. Salvo en el parchís.
dejar los dulces. Donde yo los vea.
hacer deporte de equipo. El bingo cuenta.
cuidar las plantas. Las de plástico van muy bien.
no quedarse dormido en las campanadas.
dar menos consejos. Hazme caso, que es lo mejor.
revisar el cartón antes de gritar línea.
viajar más. Del salón a la cocina, y vuelta.
cumplir los propósitos. Del año que viene."""
PROPOSITOS = ["Propósito de año nuevo: " + x for x in _P.replace("Cinco minutitos arriba, cinco minutitos abajo", "Minutito arriba, minutito abajo").replace("dormir ocho horas. Repartidas en la siesta.", "dormir más. Empezando por la siesta.").replace("Llamarlo segundo plato", "Llamarlo merienda").replace("Los de este verano primero", "Empezando por los del verano").split("\n")]

NOCHEVIEJA = {
    "bienvenida1": "¡Buenas noches! Bienvenidos al gran bingo de Nochevieja. Preparen los cartones, y dejen las uvas en paz, que todavía no toca.",
    "bienvenida2": "¡Atención, familia! Última oportunidad del año para cantar bingo. El que no gane hoy, que se lo apunte como propósito.",
    "bienvenida3": "¡Hola, hola, hola! Esto es como la Puerta del Sol, pero con calefacción y sin sitio en el sofá. Mucha suerte a todos.",
    "lineaok1": "¡La línea es correcta! Enhorabuena. Ya hay para uvas sin pepitas.",
    "lineaok2": "¡La línea es buena! Un aplauso, y una copita de cava.",
    "lineano1": "La línea no es correcta. Eso eran los cuartos, no las campanadas. Continuamos.",
    "lineano2": "Pues no, esa línea no es correcta. Propósito de año nuevo: mirar bien el cartón. Continuamos.",
    "bingook1": "¡El bingo es correcto! ¡Enhorabuena! Así sí que se termina el año.",
    "bingook2": "¡Bingo correcto! ¡Feliz año nuevo! El cava lo paga esa mesa.",
    "bingono1": "El bingo no es correcto. ¡Uy, qué bochorno! Menos mal que el año ya se acaba. Continuamos.",
    "bingono2": "Pues no hay bingo. A ese cartón le faltan números, y al jugador, gafas. Continuamos.",
    "ultima": "Y no quedan más bolas. Ni más año, casi. Alguien se ha dormido antes de las campanadas.",
    "cuartos": "¡Atención, que ahora vienen los cuartos! ¡Que nadie coma todavía!",
    "ahorasi": "¡Ahora sí! ¡A comer!",
    "felizano": "¡Feliz año nuevo! Si alguien sigue masticando, que levante la mano.",
}

# Letra de la canción (original), recitada por el locutor sobre la música
LETRA = ["Se acaba el año, y yo sin cantar.", "Faltaba un número, y no quiso llegar.",
         "Las uvas peladas, el cava a enfriar.", "Y el cuñado, otra vez, me quiere ganar.",
         "Que suenan los cuartos, ¡no vale empezar!", "Que siempre hay alguien, que se va a atragantar.",
         "Un brindis por todos, por los que no están.", "Y que el año que viene, me toque cantar."]


DINERO = {f"m{n}": palabra(n) for n in range(91, 100)}
DINERO.update({"m0": "cero", "m1": "un", "m21": "veintiún", "m100": "cien", "mc1": "ciento",
               "mc2": "doscientos", "mc3": "trescientos", "mc4": "cuatrocientos", "mc5": "quinientos",
               "mc6": "seiscientos", "mc7": "setecientos", "mc8": "ochocientos", "mc9": "novecientos",
               "mmil": "mil", "meuro": "euro", "meuros": "euros", "mcon": "con", "mcent": "céntimos", "mcent1": "céntimo"})
DINERO.update({f"m{d}1": f"{DEC[d]} y un" for d in range(3, 10)})


def clips():
    c = {}
    for n in range(1, 91):
        c[f"n{n}"] = palabra(n)
        if n > 9:
            c[f"c{n}"] = f"{CIF[n // 10]}, {CIF[n % 10]}"
        c[f"h{n}"] = CHISTES[n]
    c.update({f"f_{k}": v for k, v in FRASES.items()})
    c.update({f"v_{k}": v for k, v in NOCHEVIEJA.items()})
    c.update({f"p{i}": t for i, t in enumerate(PROPOSITOS)})
    c.update({f"letra{i}": t for i, t in enumerate(LETRA)})
    c.update(DINERO)
    return c
