async function procesarMensajesMorthemar({
    page,
    mensajes,
    mensajesRespondidos,
    BOT_USERNAME,
    usuariosEspeciales,
    historialConversaciones,
    grimorio,
    enviarMensaje,
    delay,
    responderDesdeGrimorioConResumen,
    enviarAMorthemar,
    dividirTextoPorPalabras,
    guardarHistorialDiario
}) {

  try { // ✅ Envuelve toda la función para permitir catch

    // 🔹 BLOQUE DE IGNORAR USUARIOS
    const IGNORAR_USUARIOS = [
        BOT_USERNAME,
        "Morthemar",
        "boypy",
        "Boypy",
        "desconocido",
        "Tu",
        "tú",
        "Lhuna",
        "Lhuna (BOT)", 
	"user-384176164",
        "user-383682775"
    ];

    const mensajesFiltrados = mensajes.filter(
        m => !IGNORAR_USUARIOS.includes(m.usuario)
    );

    for (const mensaje of mensajesFiltrados) {
        const texto = mensaje.texto.toLowerCase();
        const key = mensaje.usuario + texto;
        if (mensajesRespondidos.has(key)) continue;
        mensajesRespondidos.add(key);
    }

    // 🔹 Función interna para enviar fragmentos
    async function enviarFragmentos(page, fragmentos, pausa = 700) {
        for (const frag of fragmentos) {
            await enviarMensaje(page, frag);
            await new Promise(r => setTimeout(r, pausa));
        }
    }

    // BLOQUE MIS FUNCIONES EXPLPICADAS
    const mensajesfunciones = mensajesFiltrados.filter(m =>
        /\b(funciones|comandos)\b/i.test(m.texto) &&
        !mensajesRespondidos.has(`correccion:${m.usuario}:${m.texto}`)
    );

    for (const msg of mensajesfunciones) {
        const id = `correccion:${msg.usuario}:${msg.texto}`;
        mensajesRespondidos.add(id);

    const fragmentosfunciones = [
        "Claro que si! con mucho gusto te muestro cuales son mis funciones a detalle. Espero puedan serte de ayuda",
	"Mensajero - esta funcion te permite dejarle un mensaje a mi amo, cuando el no se encuentra disponible. para poder dejarle un mensaje unicamente usa el comando (dile a tu amo) seguido de tu mensaje, y posteriormente guardare lo que hayas puesto",
	"Traductor - puedes tener acceso a mi traductor usando el comando (traduce) seguido de lo que deseas traducir y al final de la linea coloca (a español, ingles, etc), y asi en pocos segundos tendras la traduccion",
	"Hablar Con Migo -  para hablar directamente, puedes usar el comando (boypy) dentro de tu horacion, no importa si es al inicio, en medio o al final, despues de unos segundos te respondere",
    ];

    await enviarFragmentos(page, fragmentosfunciones, 10000);
}

    // BLOQUE SAN KIOTO
    const mensajesSanKioto = mensajesFiltrados.filter(m =>
        /\b(san|kioto|kio)\b/i.test(m.texto) &&
        !mensajesRespondidos.has(`correccion:${m.usuario}:${m.texto}`)
    );

    for (const msg of mensajesSanKioto) {
        const id = `correccion:${msg.usuario}:${msg.texto}`;
        mensajesRespondidos.add(id);

    const fragmentosSanKioto = [
	"Desde las sombras que bordeaban la estancia, emergió Morthemar, su figura erguida como una sentencia no pronunciada. Cada paso resonaba como el tañido de una campana fúnebre, su bastón de marfil golpeando el mármol negro con la precisión de una ejecución. El silencio se quebró bajo su presencia, como si el Inframundo mismo contuviera el aliento.",
	"Sus ojos, vacíos de misericordia, se fijaron en el intruso con una intensidad que parecía arrancar las capas del alma.",
	"Con voz grave, densa como la tumba y afilada como un decreto divino, habló:",
	"—Has cometido un error... Uno que no se perdona fácilmente en estas tierras.",
	"Se detuvo frente a él. Ya no como un sirviente, sino como un juez eterno.",
	"—No es *Kioto*. No es *San*, ni mucho menos esa burla imperdonable que has osado articular. Pronunciar mal su nombre es más que una falta. Es un acto de irreverencia ante el soberano absoluto del Inframundo.",
	"El aire en la sala se tornó espeso, casi sólido, como si los propios ladrillos de la realidad amenazaran con colapsar bajo el peso de su ira.", 
	"—Su nombre es SanKioto. Cada sílaba lleva el eco del abismo. Cada letra arde con el fuego de los condenados. Con S-K. Y con temor.",
	"Un estremecimiento recorrió el suelo, como si algo debajo de la superficie se hubiese agitado. Morthemar inclinó apenas la cabeza, no por cortesía, sino por ritual de sentencia.",
	"—El Maestro ha tolerado blasfemias mayores... pero nunca ha ignorado la profanación de su nombre. Si desea continuar respirando bajo este techo, rectifique de inmediato. O será removido de este plano.",
	"Y sin esperar respuesta, Morthemar se desvaneció entre las sombras como humo desgarrado, dejando tras de sí el eco helado de una advertencia y la certeza de que el perdón es un lujo ajeno al reino de los muertos."
    ];

    await enviarFragmentos(page, fragmentosSanKioto, 10000);
}

// 3️⃣ Bloque de activador para anime
const mensajesanime = mensajesFiltrados.filter(m =>
    /\b(donde puedo ver|a donde lo veo|donde lo puedo|nuestra historia)\b/i.test(m.texto) &&
    !mensajesRespondidos.has(`correccion:${m.usuario}:${m.texto}`)
);

for (const msg of mensajesanime) {
    const id = `correccion:${msg.usuario}:${msg.texto}`;
    mensajesRespondidos.add(id);

    const fragmentosAnime = [
	"Un murmullo extraño atravesó la penumbra, como si la pregunta hubiera herido el silencio mismo de la eternidad. Las sombras vibraron con un peso antiguo, y un aire helado recorrió la sala, presagio de una respuesta que no podía ser pronunciada por labios mortales.",
	"Tac... tac... El eco de pasos invisibles rompió la quietud, y de entre la oscuridad absoluta emergió Morthemar, arrastrando con él un vacío que apagaba la luz y los suspiros. Su figura se alzó solemne, y con la lentitud de un juicio eterno, extendió su brazo. Debajo de él, oculto hasta ese instante, descansaba un tomo imponente, encuadernado en sombras vivas: el Grimorio del Abismo.",
	"Con dedos que parecían arrastrar ecos de condena, abrió sus páginas, y cada símbolo grabado en ellas se encendió con un fulgor oscuro, como si respirara un poder más allá del entendimiento. El silencio se quebró con su voz, profunda y metálica, reverberando como un eco que no admite réplica:",
	"—Habéis preguntado por la historia que os corresponde...",
	"El grimorio suspiró, y las letras se reacomodaron en la penumbra. Entonces, Morthemar reveló lo escrito, como quien sentencia un destino irrevocable:",
	"Saga de Hades http://398bd6507b7d.ngrok-free.app/access/iXwR6Cf1gQjOPGJm59PfjQ",
	"The Lost Canvas http://398bd6507b7d.ngrok-free.app/access/4CBrLZwKDrirHrwVX9dwyw",
	"Las antorchas vacilaron como si temieran esa revelación, y el aire se volvió más denso, obligando a cada sombra a inclinarse ante la presencia del grimorio. Morthemar cerró el libro con un estruendo seco, y su sentencia final flotó como un filo en el vacío:",
	"—He aquí lo que buscáis. Guardadlo con reverencia... pues quien ose profanarlo será devorado por el mismo silencio que ahora os observa.",
	"Y con ello, la oscuridad lo reclamó nuevamente, dejando tras de sí un eco helado que se aferraba a cada rincón, como una advertencia eterna."
];

    await enviarFragmentos(page, fragmentosAnime, 10000);
}

// 3️⃣ Bloque de activador para rolplay
const mensajesrolplay = mensajesFiltrados.filter(m =>
    /\b(rolplay|rol play|rol|roler)\b/i.test(m.texto) &&
    !mensajesRespondidos.has(`correccion:${m.usuario}:${m.texto}`)
);

for (const msg of mensajesrolplay) {
    const id = `correccion:${msg.usuario}:${msg.texto}`;
    mensajesRespondidos.add(id);

    const fragmentosRolPlay = [
	"Un escalofrío recorrió la penumbra cuando la palabra surgió del vacío, y el aire se volvió pesado, cargado de un presagio que ni siquiera podía ser nombrado.",
	"Un eco seco rebotó entre las paredes de la sala, resonando como un lamento antiguo que se negaba a morir.",
	"Tac... tac... El sonido de pasos invisibles parecía medir la gravedad del sacrilegio apenas pronunciado.",
	"Morthemar emergió de la oscuridad más absoluta, arrastrando consigo un silencio que absorbía la luz y los susurros. Sus ojos centellearon con un fulgor fúnebre, y al detenerse frente al trono, su voz surgió profunda, metálica y definitiva:",
	"—¿Qué abominación es esta que os atrevisteis a traer a mi presencia?",
	"Un gruñido seco y áspero se escapó de su garganta, y pareció rozar cada sombra de la sala, haciendo temblar incluso el aire.",
	"—Engendros de necedad, vuestra lengua ha pronunciado lo que no existe, lo que no tiene forma ni derecho a la eternidad. Aquí no hay juego, no hay invención: solo hay la realidad absoluta que sirve al inframundo.",
	"Alzó su bastón, y las llamas de las antorchas vacilaron, inclinándose como si supieran que la insignificancia de esa palabra no merecía luz.",
	"—Lo que habéis osado nombrar no pertenece a este reino, no merece siquiera ser concebido. Cada sombra que respira, cada eco de eternidad que palpita aquí, os observa y reprueba vuestro atrevimiento.",
	"El suelo vibró como si el mismo mundo latiera con su indignación, y las sombras se arremolinaron, filtrando un aire helado que cortaba la carne y el pensamiento.",
	"—Quien invoque lo inexistente ante mí será marcado, despojado de toda influencia y arrojado a la nada que corresponde a su osadía. No hay clemencia, no hay razón: solo el juicio de lo eterno.",
	"Morthemar retrocedió, fundiéndose de nuevo en la penumbra, dejando que su voz flotara en la sala como un filo cortante, reverberando entre cada piedra y cada sombra:",
	"—Que nadie vuelva a traer aquí lo que no es, porque la eternidad no tolera la ignorancia, y su eco se cobrará en la nada para siempre."
];

    await enviarFragmentos(page, fragmentosRolPlay, 10000);
}

// 3️⃣ Bloque de activador para vampiros
const mensajesvampiros = mensajesFiltrados.filter(m =>
    /\b(vampiros|vampiro)\b/i.test(m.texto) &&
    !mensajesRespondidos.has(`correccion:${m.usuario}:${m.texto}`)
);

for (const msg of mensajesvampiros) {
    const id = `correccion:${msg.usuario}:${msg.texto}`;
    mensajesRespondidos.add(id);

    const fragmentosVampiro = [
	"Un escalofrío recorrió la penumbra cuando la palabra maldita fue pronunciada. El aire se volvió denso, como si las sombras mismas se negaran a compartir el mismo espacio con aquello que había sido nombrado.",
	"Un eco seco resonó en la sala:",
	"Tac... tac...",
	"Morthemar emergió, arrastrando consigo un vacío más profundo que la noche. Sus ojos centellearon con un destello fúnebre, y al detenerse frente al trono, su voz retumbó como hierro contra piedra:",
	"—¿Vampiros...?",
	"Un gruñido áspero se escapó de su garganta, cargado de desprecio.",
	"—Engendros de hambre impura, parásitos de la carne y la sangre. No sois más que sombras decadentes que juegan a ser eternos... pero la eternidad no os pertenece.",
	"Alzó su bastón, y las llamas negras de las antorchas se inclinaron como sometidas a su voluntad.",
	"—En este reino no tienen cabida. Si alguno de esos cadáveres andantes osa caminar entre nosotros... será arrancado de las sombras y devuelto a la nada.",
	"El suelo retumbó como un lamento profundo, y las tinieblas mismas parecieron cerrarse con violencia, como si desgarraran cualquier rastro vampírico del lugar.",
	"Morthemar se volvió a perder en la oscuridad, dejando solo un murmullo áspero en el aire:",
	"—Que jamás se atrevan a ser pronunciados aquí... o la expulsión será eterna."
    ];

    await enviarFragmentos(page, fragmentosVampiro, 10000);
}

// 7️⃣ Bloque de bienvenida para nuevos ingresos
const ingresos = mensajes.filter(m =>
    m.texto.toLowerCase().includes('se ha unido al chat') &&
    !mensajesRespondidos.has(`ingreso:${m.usuario}:${m.texto}`)
);

for (const ingreso of ingresos) {
    const id = `ingreso:${ingreso.usuario}:${ingreso.texto}`;
    mensajesRespondidos.add(id);

    const nombreNuevo = ingreso.texto.split(' ')[0];

    await delay(10000); // Espera 10 segundos antes de enviar el mensaje

const fragmentosBienvenida = [
    `El Inframundo te da la bienvenida ${nombreNuevo}, Que las sombras guíen tus pasos...`,
    "Has cruzado el umbral del Inframundo. Mi nombre es Morthemar, Mayordomo de estas tierras oscuras y sirviente más leal del Amo.",
    "Adelante... siéntase libre de adentrarse y tomar asiento, pues mi señor no se encuentra en estos momentos.",
    "Tal vez, si su alma es digna... él mismo le atenderá cuando regrese.",
    "Mientras tanto, si desea entablar conversación, puede hacerlo.",
    "Pero no se equivoque: no soy un anfitrión, ni busco complacer.",
    "Pronuncie mi nombre en su mensaje, y le responderé (pero sea paciente, puedo llegar a demorar un poco en responder).",
    "Si quieres dejarle un mensaje a mi amo solo indícamelo de la siguiente manera |dile a tu amo| y posteriormente tu mensaje en la misma línea. Así mi amo sabrá que lo buscas",
    "Fuera de ello, no espere de mí más cordialidad... ni hospitalidad alguna.",
    "Si deseas saber cuales son mis funciones mas adetalle, puedes pedirme que te las proporciones y con gusto te las are saber, asi podras tener una interaccion mas precisa con migo"
];

    await enviarFragmentos(page, fragmentosBienvenida, 5000);
    console.log(`👋 Mensaje de bienvenida enviado a ${nombreNuevo}`);
}



//------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

//(A)-8 saludo (morthemar le envia un saludo a aquella persona que se lo pidio ) → responde saludos personalizados según usuario.

const saludos = mensajesFiltrados.filter(m =>
    /\b(hola|buenas|hey|qué tal|holi|saluden|saludes|saluda)\b/i.test(m.texto) &&
    !mensajesRespondidos.has(`saludo:${m.usuario}:${m.texto}`)
);


      for (const saludo of saludos) {
        const idSaludo = `saludo:${saludo.usuario}:${saludo.texto}`;
        mensajesRespondidos.add(idSaludo);

        let mensajeSaludo;

        if (usuariosEspeciales[saludo.usuario]) {
          mensajeSaludo = `Mi respeto eterno, ${usuariosEspeciales[saludo.usuario]}. Os saludo con la reverencia que merecéis.`;
        } else {
          mensajeSaludo = `Saludos, ${saludo.usuario}. Que las sombras os sean propicias...`;
        }

        await enviarMensaje(page, mensajeSaludo);
        console.log(`🤝 Saludo automático enviado a ${saludo.usuario}`);
      }

//------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

//(A)-8 agradecimiento (morthemar le envia una respuesta de no agradecimiento a aquella persona que se lo pidio ) → responde saludos personalizados según usuario.

      // 7.-(A)-9 Agradecimientos → responde con frase fija.
      const agradecimientos = mensajesFiltrados.filter(m =>
        /\b(gracias|muchas gracias|mil gracias|te agradezco|se agradece|gracias morthemar)\b/i.test(m.texto) &&
        !mensajesRespondidos.has(`agradecimiento:${m.usuario}:${m.texto}`)
      );

      for (const agradecimiento of agradecimientos) {
        const idAgradecimiento = `agradecimiento:${agradecimiento.usuario}:${agradecimiento.texto}`;
        mensajesRespondidos.add(idAgradecimiento);

        const respuesta = `No hay nada que agradecer... Las sombras solo devuelven lo que les pertenece.`;

        await enviarMensaje(page, respuesta);
        console.log(`🎉 Respuesta de agradecimiento enviada a ${agradecimiento.usuario}`);
      }

//------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// ╔══════════════════════════════════════════════════════╗
// ║        BLOQUE: REGISTRO DE RESPUESTAS DE NEGOCIO TXT                     ║
// ╚══════════════════════════════════════════════════════╝

const IGNORAR_USUARIOS_NEGOCIO = [
    BOT_USERNAME,
    "Lhuna",
    "Lhuna (BOT)",
    "Lhuna BOT",
    "desconocido",
    "Tu",
    "tú",
    "user-384176164",
    "Morthemar",
    "boypy",
    "(BOT) Lhuna",
    "SanKioto",
    "Morthemar",
    "user-383446713"
]; 

const mensajesRegistroNegocio = mensajes.filter(m => !IGNORAR_USUARIOS_NEGOCIO.includes(m.usuario));

for (const mensaje of mensajesRegistroNegocio) {
    const texto = mensaje.texto.toLowerCase();

    if (texto.includes("credito") || texto.includes("creditos")) {
        await enviarMensaje(page, "Hola, actualmente mi amo esta manejando el tema de los creditos de forma privada y discreta. No puedo dar detalles completos aquí dentro de la plataforma, pero si deseas más información o saber cómo funciona el proceso, puedes contactarme directamente por WhatsApp. Ahí te podré explicar todo de manera clara y segura... (pide informacion y se te dara el contacto");
        continue;
    }

    const activadoresPrepagada = ["prepagada", "prepagadas", "tarjeta", "tarjetas", "prepaid", "prepaids", "prepaid card", "prepaids cards"];
    if (activadoresPrepagada.some(palabra => texto.includes(palabra))) {
        await enviarMensaje(page, "Hola, actualmente mi amo esta manejando el tema de las tarjetas prepagadas de forma privada y discreta. No puedo dar detalles completos aquí dentro de la plataforma, pero si deseas más información o saber cómo funciona el proceso, puedes contactarme directamente. Ahí te podré explicar todo de manera clara y segura... (pide informacion y se te dara el contacto");
        continue;
    }

    const activadoresCreador = ["crear", "producto", "pedido", "diseño"];
    if (activadoresCreador.some(palabra => texto.includes(palabra))) {
        await enviarMensaje(page, "Mi amo es creador de productos hechos desde cero y completamente personalizados. Mi trabajo consiste en diseñar y desarrollar artículos únicos, adaptados al gusto y las necesidades de cada persona. La idea es que no recibas algo genérico, sino un producto pensado especialmente para ti, con los detalles y estilo que prefieras... (pide informacion y se te dara el contacto");
        continue;
    }

    const activadoresBot = ["bot", "bots", "Bot", "Bots", "npc"];
    if (activadoresBot.some(palabra => texto.includes(palabra))) {
        await enviarMensaje(page, "Mi amo se dedica a crear bots personalizados, diseñados según las necesidades de cada persona o proyecto. Estos bots pueden adaptarse a distintas funciones, como responder mensajes, automatizar tareas, o incluso interactuar en plataformas específicas. Si tienes alguna idea o te interesa contar con un bot a la medida, puedo orientarte y desarrollar la solución que mejor se ajuste a lo que buscas. (pide informacion y se te dara el contacto");
        continue;
    }

    const activadoresContacto = ["comunico", "contacto", "Informacion", "Información", "informacion"];
    if (activadoresContacto.some(palabra => texto.includes(palabra))) {
        await enviarMensaje(page, "Si deseas ponerte en contacto conmigo de manera más rápida y directa, puedes escribirme mediante Telegram y con gusto te atendere https://t.me/SanKioto.");
        continue;
    }
}



//------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------



      // 7.-(A)-10 Menciones indirectas a Morthemar (sin "boypy") → responde con frases enigmáticas.
      const mencionesIndirectas = mensajesFiltrados.filter(m => {
        const texto = m.texto.toLowerCase();
        const mencionaMorthemar = ['mayordomo', 'empleado de hades', 'mayordomo del inframundo']
          .some(alias => texto.includes(alias));
        const contieneBoypy = texto.includes('boypy');
        const yaRespondido = mensajesRespondidos.has(`mencion:${m.usuario}:${m.texto}`);
        return mencionaMorthemar && !contieneBoypy && !yaRespondido;
      });

      for (const mencion of mencionesIndirectas) {
        const idMencion = `mencion:${mencion.usuario}:${mencion.texto}`;
        mensajesRespondidos.add(idMencion);

        const reaccionesOscuras = [
          `**«Pronuncias mi nombre… y las sombras se estremecen. No abuses de ese privilegio.»**`,
          `**«Mi eco no es para entretener… ¿acaso me invocas sin necesidad?»**`,
          `**«Tu voz ha tocado mi nombre… vigila tu lengua, mortal.»**`,
          `**«¿Morthemar...? El mayordomo escucha… siempre.»**`,
          `**«Las criptas resuenan cuando mi nombre es llamado. ¿Deseas atención o condena?»**`
        ];

        const respuestaRandom = reaccionesOscuras[Math.floor(Math.random() * reaccionesOscuras.length)];

        await enviarMensaje(page, respuestaRandom);
        console.log(`👁️ Respuesta enigmática enviada a ${mencion.usuario}`);
      }

      // 7.-(A)-11 Preguntas directas (que mencionan "boypy" o "to me") →
      const preguntasMorthemar = mensajesFiltrados.filter(m =>
  (/\b(boypy|to me)\b/i.test(m.texto) || m.responderSiOSi) && // <--- Acepta el comando O la marca de modo libre
  !mensajesRespondidos.has(`pregunta:${m.usuario}:${m.texto}`)
);

      // Para usar mensajes de "pensando"
      const mensajesPensando = [
        "Estoy pensando... ",
        "Reflexionando en las sombras... ",
        "Consultando los antiguos pergaminos... ",
        "Las sombras me guían... espera un momento... ",
        "Mi mente vaga por el Inframundo, espera... "
      ];

      function mensajePensandoAleatorio() {
        const indice = Math.floor(Math.random() * mensajesPensando.length);
        return mensajesPensando[indice];
      }

// 7.-(A)-12, 13, 14, 15, 16, 17: Procesar preguntas directas
for (const pregunta of preguntasMorthemar) {
    const idPregunta = `pregunta:${pregunta.usuario}:${pregunta.texto}`;
    mensajesRespondidos.add(idPregunta);

    const historialUsuario = historialConversaciones[pregunta.usuario] || [];


    // 7.-(A)-13 Envía mensaje de "pensando" aleatorio.
//    await enviarMensaje(page, mensajePensandoAleatorio());
//    await delay(1000);

    // 7.-(A)-14 Minimiza ventana Edge.
    //minimizarVentanaEdge();


        // 7.-(A)-15 Intenta responder usando Grimorio, si no genera respuesta general con Ollama.
        const respuestaGrimorio = await responderDesdeGrimorioConResumen(pregunta.texto, grimorio);

        let respuestaFinal;
        if (respuestaGrimorio) {
          respuestaFinal = `${respuestaGrimorio}`;
          console.log(`📚 Respuesta de Grimorio para ${pregunta.usuario}`);
        } else {
          const respuestaOllama = await enviarAMorthemar(pregunta.texto, pregunta.usuario, historialUsuario);
          respuestaFinal = `${respuestaOllama}`;
          console.log(`🤖 Respuesta generada para ${pregunta.usuario}`);
        }

        // 7.-(A)-16 Maximiza ventana.
        //maximizarVentanaEdge();

        // 7.-(A)-17 Envía la respuesta dividida en fragmentos.
        const fragmentos = dividirTextoPorPalabras(respuestaFinal, 160);
        for (const fragmento of fragmentos) {
          await enviarMensaje(page, `${fragmento} `);
          await delay(1500);
        }

// 7.-(A)-18 Actualiza historial con marca de fecha para filtrado
const fechaIso = new Date().toISOString().split('T')[0]; // Obtiene YYYY-MM-DD
historialConversaciones[pregunta.usuario] = historialConversaciones[pregunta.usuario] || [];

// Agregamos la marca [YYYY-MM-DD] al inicio de cada línea
historialConversaciones[pregunta.usuario].push(`[${fechaIso}] Usuario: ${pregunta.texto}`);
historialConversaciones[pregunta.usuario].push(`[${fechaIso}] Morthemar: ${respuestaFinal}`);

// Guardamos (la función en index.js se encargará de solo escribir los de hoy)
await guardarHistorialDiario(historialConversaciones);

      }



      // 7.-(A)-20 Detecta salidas del chat → envía despedida sarcástica, actualiza historial.
      const salidas = mensajes.filter(m =>
        m.texto.toLowerCase().includes('ha abandonado el chat') &&
        !mensajesRespondidos.has(`salida:${m.usuario}:${m.texto}`)
      );

      for (const salida of salidas) {
        const idSalida = `salida:${salida.usuario}:${salida.texto}`;
        mensajesRespondidos.add(idSalida);

        const match = salida.texto.match(/^(.*?)\s+ha abandonado el chat/i);
        const nombre = match ? match[1].trim() : salida.usuario;

        const despedidasSarcasticas = [
          `**«Oh, qué tragedia... ${nombre} nos ha dejado. El vacío que deja es tan profundo como un suspiro. Que no se le olvide lo que nunca aportó.»**`,
          `**«Otra alma que no soportó la penumbra. Adiós, ${nombre}. Tu partida no será recordada... ni por los ecos.»**`,
          `**«Cuánta pena… ${nombre} se ha marchado. Las sombras se sacuden de emoción… o quizás solo era polvo.»**`,
          `**«Adiós, ${nombre}. Tu partida ha conmovido incluso a las telarañas. Vuelve pronto… o no.»**`,
          `**«Qué inesperado… ${nombre} se ha marchado. El Inframundo apenas lo notará.»**`
        ];

        const despedidaTexto = despedidasSarcasticas[Math.floor(Math.random() * despedidasSarcasticas.length)];
        const despedida = `${despedidaTexto}`;

        await enviarMensaje(page, despedida);
        console.log(`Despedida enviada por la salida de ${nombre}`);

        // Guardar en historial
        historialConversaciones[nombre] = historialConversaciones[nombre] || [];
	historialConversaciones[nombre].push(`${nombre}: ${salida.texto}`);
        historialConversaciones[nombre].push(`Morthemar: ${despedidaTexto}`);

        await guardarHistorialDiario(historialConversaciones);

      }

      // 7.-(A)-21 Detecta comando "bp sal" para salir → responde, ejecuta secuencia para salir del chat, cerrar sesión, cerrar Edge y el bot.
      const comandosSalida = mensajesFiltrados.filter(m =>
        m.texto.toLowerCase().includes('bp sal') &&
        !mensajesRespondidos.has(`salir:${m.usuario}:${m.texto}`)
      );

      for (const cmd of comandosSalida) {
        const idSalida = `salir:${cmd.usuario}:${cmd.texto}`;
        mensajesRespondidos.add(idSalida);

        await enviarMensaje(page, `Como deseáis... me retiro entre sombras.`);
        await delay(2000); // Pequeña pausa antes de salir

        // Abrir menú "más acciones"
        const botonMasAcciones = await page.$('li.fade-hover[data-nav="room-aux"]');
        if (botonMasAcciones) await botonMasAcciones.click();
        await delay(5000);

        // Click en "Irse del Chat"
        const irseDelChat = await page.$('li[data-menu-item="leave_room"]');
        if (irseDelChat) await irseDelChat.click();
        await delay(5000);

        // Abrir menú cuenta
        const menuCuenta = await page.$('li.nav-item.nav-account.open-drawer[data-drawer="account"]');
        if (menuCuenta) await menuCuenta.click();
        await delay(5000);

        // Click en "Cerrar sesión"
        const cerrarSesionBtn = await page.$('li.drawer-signout[data-action="signout"]');
        if (cerrarSesionBtn) await cerrarSesionBtn.click();
        await delay(10000);

        // Cerrar navegador Edge con comando de sistema
        const { exec } = require('child_process');
        exec('taskkill /f /im msedge.exe', (err) => {
          if (err) console.error("❌ Error al cerrar Edge:", err);
          else console.log("ðŸ•¯ï¸ Edge cerrado correctamente.");
        });

        await delay(20000);

        console.log("🕯️ Morthemar ha cerrado sesión y finalizará el proceso.");
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Intentar cerrar la ventana CMD donde se ejecuta el bot
        exec('taskkill /f /fi "WINDOWTITLE eq Morthemar"', (err) => {
          if (err) {
            console.error("❌ No se pudo cerrar la ventana CMD automáticamente:", err);
          } else {
            console.log("✔ Ventana CMD cerrada.");
          }
          // Finalizar proceso Node.js
          process.exit(0);
        });
      }

    } catch (error) {
        // Manejo de errores general
        console.error('❌ Error en procesarMensajesMorthemar:', error.message);
        await delay(5000);
    }
}

module.exports = { procesarMensajesMorthemar };
