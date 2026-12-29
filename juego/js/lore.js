(function () {
  'use strict';

  // Textos editables del juego. Parodia amistosa: frases y finales son ficción.
  // resumen: solo datos públicos con fuente. Si no hay fuente fiable, se describe al personaje del juego.
  window.BL = window.BL || {};

  BL.lore = {
    alex: {
      apodo: 'El Tirador de Ideas',
      resumen: 'Comunicador, editor audiovisual y músico de Lima; participa en Contratapa. En el juego, nunca se queda sin algo que lanzar.',
      fraseInicio: '¡Tranquilo, que esto se edita en vivo!',
      frasesVictoria: [
        '¡Corte, toma y victoria!',
        '¡Se grabó todo, campeón!',
        '¡Ese final quedó para el reel!'
      ],
      fraseDerrota: 'Pucha, me quedé sin tomas.',
      final: [
        'Tras el torneo, Álex guardó sus piedras en una mochila y las convirtió en un documental de sonido. El público aplaudió con ritmo de cajón.',
        'En la final de la tertulia, un trovador de piedra lanzó un acorde y la lluvia de globos siguió el compás. Nadie supo si era magia o buena edición.',
        'Desde entonces, cada rival que llega a Lima recibe un video corto con los mejores golpes del torneo. Ahora el ring tiene su propio canal.'
      ],
      fuentes: ['https://www.tiktok.com/@alex.febrero']
    },

    gianna: {
      apodo: 'La Lluvia de Corazones',
      resumen: 'Periodista y activista; conduce Sacúdete Sin Culpa con Sofía Carrillo. En el juego reparte corazones de colores sobre el ring.',
      fraseInicio: '¡Hoy llueve corazones, a bailar!',
      frasesVictoria: [
        '¡Que caigan los corazones de victoria!',
        '¡Se sacudió el ring y ganó la alegría!',
        '¡Esta ronda es de todas!'
      ],
      fraseDerrota: 'Me sacudí, pero la lluvia no me alcanzó.',
      final: [
        'Gianna llevó sus corazones a una feria de barrio, donde cada puesto recibió un globo de colores. La gente bailó hasta que el sol se fue a dormir.',
        'Al final del torneo recibió una gran caja de pañuelos de colores, que usó para secarse las lágrimas de risa. Nadie se mojó más que el jurado.',
        'Su próxima sesión de radio empieza con un aplauso de estrellitas. Si alguien pregunta por la final, ella responde: “Llovió, pero fue bonito”.'
      ],
      fuentes: ['https://en.wikipedia.org/wiki/Gianna_Camacho', 'https://www.youtube.com/watch?v=BSeINTHBk5o']
    },

    amigable: {
      apodo: 'El Látigo de las Noticias',
      resumen: 'Creador de contenido sobre actualidad en YouTube y TikTok. En el juego, su látigo castiga desde la distancia justa.',
      fraseInicio: '¡Hoy les traigo la noticia del ring!',
      frasesVictoria: [
        '¡Primicia: victoria para mí!',
        '¡Latigazo de actualidad, ganó Amigable!',
        '¡Suscríbete, que ganamos!'
      ],
      fraseDerrota: 'Se me cortó la transmisión... ¡revancha!',
      final: [
        'Amigable convirtió el torneo en su programa favorito, con titulares en cada esquina del ring. Sus fans aplaudieron con los pulgares arriba.',
        'En la última transmisión invitó a todos los rivales a un debate con cuadros de colores y un jurado de globos. Nadie ganó la discusión, pero todos ganaron pan con chicha.',
        'Desde entonces su canal lleva el sello del torneo: un látigo dorado y la frase “Noticia fresca, risa garantizada”.'
      ],
      fuentes: ['https://www.youtube.com/watch?v=piAe3I0TGwY']
    },

    lucho: {
      apodo: 'El Caballero de la Funa Mortal',
      resumen: 'Personaje del juego: traje guinda, corbata impecable y una Funa Mortal con globos “!” lentos.',
      fraseInicio: '¡Corbata puesta, a pelear con clase!',
      frasesVictoria: [
        '¡Funa cumplida, con elegancia!',
        '¡Traje guinda, victoria impecable!',
        '¡La corbata nunca se movió!'
      ],
      fraseDerrota: 'Mi corbata se arrugó, pero sigo de pie.',
      final: [
        'Lucho guardó su traje guinda en un armario de terciopelo y colgó la corbata como trofeo. Desde ese día, su globo “!” avisa cuando la elegancia necesita un aplauso.',
        'En la fiesta de cierre sirvió picarones con sonrisas y anunció que las funas ahora serían cartas de amor. El público aplaudió sin entender del todo, pero con mucho gusto.',
        'Fin de la ficción: Lucho se fue a casa con dos globos, una corbata perfecta y la promesa de volver con una revancha más amable.'
      ],
      fuentes: []
    },

    sofia: {
      apodo: 'La Dama del Lazo',
      resumen: 'Periodista y activista; conduce Sacúdete Sin Culpa con Gianna Camacho. En el juego, su lazo verde y violeta atrae al rival desde lejos.',
      fraseInicio: '¡Lazo listo, a enlazar la victoria!',
      frasesVictoria: [
        '¡Con el lazo bien puesto, gané!',
        '¡Se enlazó la victoria, qué bonito!',
        '¡Sacúdete, rival, que ya te atrapé!'
      ],
      fraseDerrota: 'El lazo se me enredó, pero vuelvo.',
      final: [
        'Sofía tejió su lazo en una alfombra de colores y la puso en el centro de la tertulia. Cada invitado dejó una palabra bonita en un hilo.',
        'Durante el cierre, el lazo verde y violeta unió a los luchadores en una foto grupal que terminó en risas y aplausos.',
        'Hoy la alfombra cuelga en la entrada del local como recordatorio: el mejor lazo es el que suma y no el que enreda.'
      ],
      fuentes: ['https://www.youtube.com/watch?v=BSeINTHBk5o']
    },

    librero: {
      apodo: 'El Buen Librero',
      resumen: '“El Buen Librero” es el proyecto de Gianfranco Hereña (Lima), docente, youtuber y gestor cultural, desde 2013; libros y literatura peruana.',
      fraseInicio: '¡Abran el libro, que empieza la tertulia!',
      frasesVictoria: [
        '¡Crítica aprobada: victoria para el librero!',
        '¡Rayo crítico, y la página se cerró con gloria!',
        '¡Final de capítulo, ganó el libro!'
      ],
      fraseDerrota: 'Me faltó una página para ganar... revancha.',
      final: [
        'El Buen Librero cerró el torneo con una lista de lecturas para todos los rivales. Cada uno se llevó un libro y una tarjeta con una sonrisa.',
        'En la última tertulia, el rayo crítico iluminó la sala y la crítica fue amable: “Muy divertido, pero hay que leer más”. Todos rieron y pidieron otro round.',
        'Desde entonces la estantería del local tiene un cartel: “Aquí se pelea con palabras, no con golpes”. Y los globos siguen flotando.'
      ],
      fuentes: [
        'https://es.wikipedia.org/wiki/Gianfranco_Here%C3%B1a'
      ]
    },

    francisco: {
      apodo: 'El Guardián del Misterio',
      resumen: 'Francisco Adrianzén, de Paradigma 0, invitado en Insomnio de El buen librero, donde se habló de curanderismo, Huaringas y misterio.',
      fraseInicio: '¡Siento buena energía en este ring!',
      frasesVictoria: [
        '¡La energía me trajo la victoria!',
        '¡Descarga perfecta, ganó el misterio!',
        '¡El ring me reconoció como campeón!'
      ],
      fraseDerrota: 'La energía se fue a dar una vuelta...',
      final: [
        'Francisco llevó su orbe eléctrico a la plaza de Cusco, donde los niños lo usaron de linterna para jugar a las escondidas. Nadie se electrocutó, solo rieron.',
        'Con la victoria organizó una charla sobre misterio y buena onda, con mate de manzanilla y preguntas graciosas. Las preguntas fueron mejores que las respuestas.',
        'Hoy, cuando alguien pierde en el ring, Francisco le ofrece un consejo: respira hondo y sigue, que la vida también tiene su trampa.'
      ],
      fuentes: ['https://podtail.com/en/podcast/el-buen-librero/']
    },

    matt: {
      apodo: 'El Fantasmita Cómico',
      resumen: 'Matt Castanheira, invitado en Insomnio de El buen librero, donde se habló de mediumnidad e historias de exorcismo.',
      fraseInicio: '¡Shh... hoy hay un fantasma en el ring!',
      frasesVictoria: [
        '¡Ese fantasmita me ayudó a ganar!',
        '¡Exorcismo cómico, victoria garantizada!',
        '¡Buu! Y la pelea se acabó.'
      ],
      fraseDerrota: 'El fantasmita se fue de vacaciones...',
      final: [
        'Matt devolvió el fantasmita a su cuerpo con una palmada y una sonrisa. El fantasma pidió disculpas por asustar tanto y le dejó una tarjeta de bienvenida.',
        'En la noche de la tertulia Matt contó historias de salón sin sustos reales, pero con mucha risa y velas de colores. Los más pequeños pidieron otra.',
        'Ahora, cada vez que alguien dice “buu”, el público responde con aplausos. Matt sonríe: el mejor exorcismo es el que deja a todos riendo.'
      ],
      fuentes: ['https://podtail.com/en/podcast/el-buen-librero/']
    },

    merlin: {
      apodo: 'El Espejo del Pasado',
      resumen: 'Merlín Chambi, de La Biblioteca de Merlín, conduce Dudas Eternas con Kevin Zavaleta y Gianfranco Hereña: un espacio de conversación y difusión cultural.',
      fraseInicio: '¡Ojo al espejo: el pasado también tiene preguntas!',
      frasesVictoria: [
        '¡El pasado me dio la razón!',
        '¡Ningún espejo me devuelve la derrota!',
        '¡Otra pregunta respondida, campeón!'
      ],
      fraseJefe: 'Mi espejo guarda todas las épocas. ¿Quién se atreve a mirarlo?',
      fraseLibrero: '¡Compa de pódcast, a ver si reflejas bien mis preguntas!',
      fraseDerrota: 'Se rompió el espejo... pero volveré a reflejarme.',
      final: [
        'Merlín colgó su espejo en la biblioteca y descubrió que, además del pasado, reflejaba las preguntas del público.',
        'Abrió un directo para responderlas todas. A la mañana siguiente todavía quedaban algunas, y nadie quería irse a dormir.',
        'Desde entonces el trofeo sirve de sujetalibros. El espejo opina que se ve muy bien ahí.'
      ],
      fuentes: ['https://www.expreso.com.pe/cultural/merlin-gianfranco-y-kevin-estrenan-dudas-eternas-youtubers-se-unen-para-seguir-difundiendo-cultura-noticia/1009636/']
    },

    kevin: {
      apodo: 'El Megáfono de la Duda Eterna',
      resumen: 'Kevin Zavaleta, de Histeria del Perú, conduce Dudas Eternas con Merlín Chambi y Gianfranco Hereña: un espacio de conversación y difusión cultural.',
      fraseInicio: '¡Atención, una duda más antes de cerrar la función!',
      frasesVictoria: [
        '¡Función terminada, con aplausos!',
        '¡Una duda más y ganó la función!',
        '¡Se cortó el rollo, gané yo!'
      ],
      fraseJefe: '¿Una duda más? Con este megáfono, siempre hay una.',
      fraseLibrero: '¡Compa de pódcast, esta función la cerramos juntos!',
      fraseDerrota: 'La función se cortó, pero la duda sigue viva.',
      final: [
        'Kevin celebró el título con una función especial y anunció la noticia por megáfono, aunque todos estaban sentados en la primera fila.',
        'La charla sobre libros y cine duró tanto que el proyector pidió un intermedio.',
        'Al apagar las luces quedó una duda flotando: ¿habrá segunda temporada? El megáfono respondió que sí.'
      ],
      fuentes: ['https://www.expreso.com.pe/cultural/merlin-gianfranco-y-kevin-estrenan-dudas-eternas-youtubers-se-unen-para-seguir-difundiendo-cultura-noticia/1009636/']
    },

    cinesmero: {
      apodo: 'El Barbas de la Butaca',
      resumen: 'Crítico de cine y youtuber, voz de Pitucos Marrones. En el juego, adivina tu próxima jugada y la confirma con una claqueta.',
      fraseInicio: '¡Tengo una teoría: esta pelea la gano yo!',
      frasesVictoria: ['¡El Barbas lo confirma!', '¡Lo dije en el minuto uno!', '¡Cinco estrellas para mi final!'],
      fraseDerrota: 'Ese giro de guion no lo vi venir.',
      final: ['Cinesmero ganó el torneo y anunció que todo estaba en su teoría número 48. Nadie encontró las otras 47, pero el público aplaudió de pie.',
        'La Pitucorp le construyó un cine de una sola butaca. Los cuyes dorados pidieron entrada y tuvo que ampliar la sala.',
        'Hoy proyecta la final cada noche y siempre descubre un detalle nuevo. El Barbas lo confirma: habrá segunda parte.'],
      fuentes: ['https://www.instagram.com/cinesmero/']
    },

    porro: {
      apodo: 'El Ladrido con Ritmo',
      resumen: 'Personaje del juego: músico de casaca negra, gorra y audífonos. Ladra a compás y, si no pierdes el ritmo, encadena tres seguidos.',
      fraseInicio: '¡Prueba de sonido: guau, guau, uno, dos!',
      frasesVictoria: ['¡Otra, otra! Bueno, ya, una más.', '¡Ladré en Do y ganaste… no, gané yo!', '¡Separa turno para la revancha!'],
      fraseDerrota: 'Me salí del compás. Desde el coro, por favor.',
      final: ['Porro que Ladra cerró el torneo con un concierto en el ring. El público no sabía la letra, así que todos ladraron el coro.',
        'Repartió marcianos de guayaba hasta que se acabó la congeladora. La fila daba tres vueltas y todos tenían su turno separado.',
        'Desde entonces, los perros del barrio ensayan los martes. Dicen que el más chiquito ya tiene representante.'],
      fuentes: []
    },

    abogado: {
      apodo: 'El Rey del Relaxo',
      resumen: 'Personaje del juego: abogado de traje oscuro que, cuando la cosa se pone tensa, entra en modo rasta y llena el ring de humo.',
      fraseInicio: 'Queda usted notificado: empieza la masterclass.',
      frasesVictoria: ['Caso cerrado. No hay más preguntas.', 'Conste en actas: gané yo.', 'La masterclass fue gratis. La próxima, con cita.'],
      fraseDerrota: 'Apelaré. Tengo copia de todo.',
      final: ['El abogado ganó el torneo y pidió que el trofeo viniera por escrito, con tres copias y sello. El jurado aún busca la tinta.',
        'Luego citó a todos los rivales a una gran conciliación. Firmaron la paz con apretones de manos y empanadas.',
        'La Pitucorp lo nombró defensor oficial de los cuyes dorados. Su primer caso, media lechuga perdida, sigue en estudio.'],
      fuentes: []
    }
  };
})();
