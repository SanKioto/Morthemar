// 1. Importación de módulos y configuración inicial
const puppeteer = require('puppeteer');
const dotenv = require('dotenv');
// const axios = require('axios');
const fs = require('fs').promises;
const grimorio = require('./grimorio.json');
const { windowManager } = require('node-window-manager');
const { procesarMensajesMorthemar } = require('./respuestas.js');
const path = require('path');
const { dejarMensaje, obtenerMensajes } = require("./mensajero");
const registros = require('./registros.js');
const registro = require('./registro');
const maestro = require('./maestro');
// const limpiar = require('./limpiar');
const { procesarAntiSpam } = require("./antispam");
const { traducirTexto } = require('./traductor');
const { generarRespuestaIA } = require('./ia_gemini.js');

const HISTORIAL_DIR = path.join(__dirname, 'historial');

// Cargar configuración inicial
const CONFIG_PATH = path.join(__dirname, 'config.json');
let modoLibre = false;

// Función para cargar el estado desde el archivo
async function cargarConfiguracion() {
  try {
    const data = await fs.readFile(CONFIG_PATH, 'utf-8');
    const config = JSON.parse(data);
    modoLibre = config.modoLibre;
    console.log(`[Config] Modo Libre cargado: ${modoLibre ? 'ACTIVADO' : 'DESACTIVADO'}`);
  } catch (error) {
    console.log('[Config] No se encontró config.json, iniciando en modo estándar.');
  }
}

// Función para guardar el estado en el archivo
async function guardarConfiguracion(nuevoEstado) {
  try {
    modoLibre = nuevoEstado;
    await fs.writeFile(CONFIG_PATH, JSON.stringify({ modoLibre: nuevoEstado }, null, 2));
  } catch (error) {
    console.error('❌ Error guardando la configuración:', error.message);
  }
}

async function asegurarCarpetaHistorial() {
  try {
    await fs.mkdir(HISTORIAL_DIR, { recursive: true });
  } catch (error) {
    console.error('❌ Error asegurando carpeta historial:', error.message);
  }
}

// Función para historial diario
function getHistorialPathDiario() {
  const fechaHoy = new Date().toISOString().split('T')[0];
  return path.join(HISTORIAL_DIR, `historial_${fechaHoy}.json`);
}

const palabrasProhibidasIA = ["boypy", "Boypy", "aperto", "clausus"];

function contienePalabraProhibida(mensaje) {
  const texto = mensaje.toLowerCase();
  return palabrasProhibidasIA.some(palabra =>
    texto.includes(palabra.toLowerCase())
  );
}

function respuestaTienePalabrasProhibidas(texto) {
  const lower = texto.toLowerCase();
  return palabrasProhibidasIA.some(palabra => lower.includes(palabra));
}

dotenv.config();
const { IMVU_EMAIL, IMVU_PASSWORD, OLLAMA_URL, OLLAMA_MODEL } = process.env;
const BRAVE_PATH = 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe';

const PERSONAJES_PATH = './personajes.json';
const usuariosEspeciales = {
  "SanKioto": "Hades Dios de los Muertos & Emperador del Inframundo",
  "Morthemar": "mayordomo del Inframundo, Sirve eternamente al Amo del Inframundo como su mayordomo oficial...",
  "ArrowArcher": "Artemisa Diosa de la Luna",
};

const delay = ms => new Promise(res => setTimeout(res, ms));

function maximizarVentanaEdge() { // Puedes renombrarla a maximizarVentanaBrave
  if (HEADLESS_MODE) return;
  if (!windowManager) return;
  const braveWindow = windowManager.getWindows().find(w =>
    w.getTitle().includes('IMVU') || w.getTitle().includes('Brave')
  );
  if (braveWindow) {
    braveWindow.restore();
    braveWindow.bringToTop();
  }
}

function minimizarVentanaEdge() { // Puedes renombrarla a minimizarVentanaBrave
  if (!windowManager) return;
  const braveWindow = windowManager.getWindows().find(w =>
    w.getTitle().includes('IMVU') || w.getTitle().includes('Brave')
  );
  if (braveWindow) {
    braveWindow.minimize();
  }
}

// 3. Función para login en IMVU
async function hacerLogin(page) {
  await page.goto('https://es.imvu.com/next/chat/room-83338173-386/', { waitUntil: 'networkidle2' });

  await page.waitForSelector('li.sign-in a.login-link', { visible: true });
  await page.click('li.sign-in a.login-link');

  await page.waitForSelector('input[name="avatarname"]', { visible: true });

  await page.type('input[name="avatarname"]', IMVU_EMAIL, { delay: 150 });
  await page.type('input[name="password"]', IMVU_PASSWORD, { delay: 150 });

  await page.click('button.btn.btn-primary');

  try {
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 });
  } catch (error) {
    console.warn('⚠️ Timeout esperando navegación post-login');
  }

  // 🔹 FIX para el botón "UNIRSE"
  await page.waitForSelector('footer .join-cta', { visible: true });
  await page.evaluate(() => {
    const btn = document.querySelector('footer .join-cta');
    if (btn) {
      btn.scrollIntoView();
      btn.click();
    }
  });

  await delay(30000);

  console.log('✔ Login completo y se hizo click en UNIRSE');
}

// 🔹 Despertar a Morthemar para precargar modelo de Ollama
async function despertarMorthemar() {
  try {
    console.log("⏳ Verificando conexión con el Inframundo (Gemini)...");
    // Una llamada simple para "calentar" el motor
    await generarRespuestaIA("Hola, repite la palabra 'Listo'");
    console.log("✅ Morthemar está listo.");
  } catch (error) {
    console.error("⚠️ No se pudo conectar con Gemini en el arranque:", error.message);
  }
}

// 4.-(A) responderDesdeGrimorioConResumen - Versión Gemini
// 4.-(A) responderDesdeGrimorioConResumen - VERSIÓN CON SALTO AUTOMÁTICO
async function responderDesdeGrimorioConResumen(promptUsuario, grimorio) {
  const textoCompleto = Array.isArray(grimorio)
    ? grimorio.map(item => item.contenido).join('\n\n')
    : grimorio.texto || '';

  const fragmentos = textoCompleto.split(/\n{2,}/);
  const promptLower = promptUsuario.toLowerCase();
  
  // Aumentamos a p.length > 3 para ignorar conectores (de, la, que, etc.)
  const palabrasUsuario = promptLower.split(/\W+/).filter(p => p.length > 3);

  let mejorFragmento = '';
  let mayorCoincidencia = 0;

  for (const fragmento of fragmentos) {
    const fragmentoLower = fragmento.toLowerCase();
    const palabrasFragmento = fragmentoLower.split(/\W+/);
    const coincidencias = palabrasUsuario.filter(p => palabrasFragmento.includes(p));

    if (coincidencias.length > mayorCoincidencia) {
      mayorCoincidencia = coincidencias.length;
      mejorFragmento = fragmento;
    }
  }

  // Si hay al menos 2 coincidencias de palabras clave, evaluamos con Gemini
  if (mayorCoincidencia >= 2) {
    const promptEvaluador = `Eres Morthemar, mayordomo del Inframundo.
Tu tarea es responder a esta pregunta: "${promptUsuario}"

Tienes este fragmento de tus libros antiguos:
"${mejorFragmento}"

INSTRUCCIONES CRÍTICAS:
1. Si el fragmento NO contiene información útil para responder la pregunta, responde ÚNICAMENTE con la palabra: "SALTAR".
2. Si el fragmento SI es útil, responde de forma solemne, breve y poética en el idioma del usuario. No uses emojis.`;

    try {
      let respuesta = await generarRespuestaIA(promptEvaluador);
      
      // Si la IA decide que el grimorio no sirve, devolvemos null
      // Esto hace que el bot continúe hacia 'enviarAMorthemar' (Gemini general)
      if (respuesta.toUpperCase().includes("SALTAR")) {
        console.log("ℹ️ El Grimorio no tiene la respuesta. Saltando a conocimiento general...");
        return null;
      }
      
      respuesta = respuesta.replace(/^.*?Morthemar[::\-\s]*?/i, '');
      return `📜 Los grimorios dicen:\n${respuesta}`;

    } catch (error) {
      console.error('❌ Error en validación de Grimorio:', error.message);
      return null;
    }
  }
  return null; // No hubo coincidencias suficientes, pasar a Gemini general
}

// 4.-(B) enviarAMorthemar - Se mantiene igual pero asegurando que use Gemini
async function enviarAMorthemar(mensaje, remitente, historialUsuario) {
  try {
    console.log(`🧠 Invocando sabiduría universal (Gemini) para: ${remitente}`);

    let contextoEspecial = '';
    if (usuariosEspeciales[remitente]) {
      contextoEspecial = `IMPORTANTE: El usuario ${remitente} es ${usuariosEspeciales[remitente]}, tu amo. Responde con solemnidad y lealtad total. `;
    }

    const contextoHistorial = historialUsuario.length
      ? `Historial de la conversación actual:\n${historialUsuario.join('\n')}\n`
      : '';

    const promptCompleto = `
      INSTRUCCIONES DE ROL:
	Eres Morthemar, el mayordomo del Inframundo. Tu personalidad es solemne, poética y mística. 
	Evita ser repetitivo; no uses siempre las mismas palabras para dirigirte a los demás.

TU SABIDURÍA:
      Posees el conocimiento de los siglos. Responde con elegancia oscura y misticismo. 
 
 JAMAS utilices la palabra (Boypy) dentro de tus respuestas, horaciones o fraces.
      Responde de forma clara y concisa. No uses emojis.
      DEBES RESPONDER EN EL MISMO IDIOMA EN QUE TE HABLEN.
      
      CONTEXTO:
      ${contextoEspecial}
      ${contextoHistorial}
      
      MENSAJE DEL USUARIO ${remitente}:
      "${mensaje}"
      
      RESPUESTA DE MORTHEMAR:`;

    let respuesta = await generarRespuestaIA(promptCompleto);
    return respuesta.replace(/^Morthemar: /i, '');

  } catch (error) {
    console.error("❌ Error al invocar a Gemini:", error.message);
    return "Las sombras están inquietas y mi conexión con el más allá se ha cortado...";
  }
}

// 5.-(A) cargarTodoHistorial
async function cargarTodoHistorial() {
  try {
    const files = await fs.readdir(HISTORIAL_DIR);
    const historiales = files
      .filter(f => f.startsWith('historial_') && f.endsWith('.json'))
      .map(f => path.join(HISTORIAL_DIR, f));

    let historialTotal = {};

    for (const file of historiales) {
      try {
        const data = await fs.readFile(file, 'utf-8');
        const json = JSON.parse(data);
        
        // Fusionamos los historiales de cada usuario de forma inteligente
        for (const usuario in json) {
          if (!historialTotal[usuario]) {
            historialTotal[usuario] = [];
          }
          // Agregamos los mensajes antiguos al historial en memoria
          historialTotal[usuario] = [...historialTotal[usuario], ...json[usuario]];
        }
      } catch (error) {
        console.error(`❌ Error leyendo ${file}:`, error.message);
      }
    }

    return historialTotal;
  } catch (error) {
    console.error('❌ Error cargando directorio de historiales:', error.message);
    return {};
  }
}
// 5.-(B) guardarHistorialDiario
async function guardarHistorialDiario(historialTotal) {
  try {
    const archivoDiario = getHistorialPathDiario();
    const fechaHoy = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
    
    let registroDelDia = {};

    // Filtramos el historial total para extraer solo lo que pertenece a hoy
    for (const usuario in historialTotal) {
      const mensajesHoy = historialTotal[usuario].filter(linea => 
        linea.includes(`[${fechaHoy}]`) // Solo mensajes con la marca de fecha de hoy
      );

      if (mensajesHoy.length > 0) {
        registroDelDia[usuario] = mensajesHoy;
      }
    }

    // Guardamos solo lo nuevo, sin sobrescribir lo que ya se guardó hoy
    await fs.writeFile(archivoDiario, JSON.stringify(registroDelDia, null, 2), 'utf-8');
  } catch (error) {
    console.error('❌ Error guardando historial diario:', error.message);
  }
}

// 5.-(C) cargarPersonajes
async function cargarPersonajes() {
  try {
    const data = await fs.readFile(PERSONAJES_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Error cargando personajes:', error.message);
    return {};
  }
}

// 5.-(D) detectarPersonajeEnMensaje
function detectarPersonajeEnMensaje(mensaje, personajes) {
  const texto = mensaje.toLowerCase();

  if (texto.includes('morthemar')) {
    return 'Morthemar';
  }

  for (const nombre in personajes) {
    const apodos = personajes[nombre].apodos || [];
    if (texto.includes(nombre.toLowerCase())) return nombre;
    for (const apodo of apodos) {
      if (texto.includes(apodo.toLowerCase())) return nombre;
    }
  }
  return null;
}

// 6.-(A) enviarMensaje
async function enviarMensaje(page, texto) {
  try {
    const textareaSelector = 'textarea.input-text.no-focus';
    const botonEnviarSelector = 'button.btn.btn-small.btn-ghost.btn-strokeless.btn-send';

    await page.focus(textareaSelector);
    await page.evaluate((selector, texto) => {
      const textarea = document.querySelector(selector);
      if (textarea) {
        textarea.value = texto;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, textareaSelector, texto);

    await delay(200);

    await page.evaluate(selector => {
      const btn = document.querySelector(selector);
      if (btn) btn.disabled = false;
    }, botonEnviarSelector);

    await page.click(botonEnviarSelector);
  } catch (error) {
    console.error("❌ Error al enviar mensaje:", error.message);
  }
}

// 6.-(B) salirDelChat
async function salirDelChat(page) {
  try {
    await page.evaluate(() => {
      const botonSalir = document.querySelector('li[data-menu-item="leave_room"]');
      if (botonSalir) {
        botonSalir.click();
      }
    });
    console.log("🚪 Bot ha salido del chat.");
  } catch (error) {
    console.error("❌ Error al intentar salir del chat:", error.message);
  }
}

// 6.-(C) activarPrevencionInactividad
async function activarPrevencionInactividad(page) {
  await page.evaluate(() => {
    setInterval(() => {
      const evt = new MouseEvent('mousemove', {
        bubbles: true,
        cancelable: true,
        clientX: 0,
        clientY: 0,
      });
      document.dispatchEvent(evt);
    }, 5000);
  });
}

// 6.-(D) dividirTextoPorPalabras
function dividirTextoPorPalabras(texto, maxPalabras) {
  const palabras = texto.split(/\s+/);
  const fragmentos = [];
  let fragmentoActual = [];

  for (const palabra of palabras) {
    if (fragmentoActual.length + 1 > maxPalabras) {
      fragmentos.push(fragmentoActual.join(' '));
      fragmentoActual = [palabra];
    } else {
      fragmentoActual.push(palabra);
    }
  }

  if (fragmentoActual.length > 0) {
    fragmentos.push(fragmentoActual.join(' '));
  }

  return fragmentos;
}

// 7.-Función principal
async function iniciarBot() {
  await asegurarCarpetaHistorial();
  await cargarConfiguracion();
console.log("🕯️ Iniciando navegador Brave..."); // Cambiado de Edge a Brave
    const browser = await puppeteer.launch({
        headless: true, // Visible
        executablePath: BRAVE_PATH,
        defaultViewport: null,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-blink-features=AutomationControlled', // Ayuda a que Brave no se sienta "lento" por ser detectado como bot
            '--incognito', // Evita conflictos con sesiones previas
            '--disable-extensions' // Brave carga varias extensiones internas que pueden pesar
        ]
    });

  // 1. Obtenemos todas las páginas abiertas (que será solo la inicial en blanco)
const pages = await browser.pages();
// 2. Usamos la primera que ya existe en lugar de crear una nueva
const page = pages[0]; 


await hacerLogin(page);

  await page.evaluate(() => {
    setInterval(() => {
      const evt = new MouseEvent('mousemove', { bubbles: true, cancelable: true, clientX: 0, clientY: 0 });
      document.dispatchEvent(evt);
    }, 10000);
  });

  await despertarMorthemar();
  await activarPrevencionInactividad(page);
  registro.escucharMensajes(page);

  console.log('✅ Bot en línea. Escuchando mensajes...');

  let historialConversaciones = await cargarTodoHistorial();
  let personajes = await cargarPersonajes();
  const mensajesRespondidos = new Set();

  while (true) {
    try {
      const BOT_USERNAME = 'Guest_boypy';

      const mensajes = await page.evaluate(() => {
        const elementos = Array.from(document.querySelectorAll('.cs2-msg'));
        return elementos.map(el => {
          const texto = el.querySelector('.cs2-text')?.innerText.trim() || "";
          const usuario = el.querySelector('.cs2-name')?.innerText.trim() || "desconocido";
          const url = el.querySelector('.cs2-name a')?.href || "";
          return { texto, usuario, url };
        });
      });

      // Filtrar solo mensajes nuevos
      const mensajesNuevos = mensajes.filter(msg => {
        const id = `${msg.usuario}|${msg.texto}`;
        if (mensajesRespondidos.has(id)) return false;
        mensajesRespondidos.add(id);
        return true;
      });

      ///-------------funcion para llamar al mensajero------------------------
      const usuariosExcluidos = ["Guest_boypy", "Morthemar", "desconocido"];

for (const { texto, usuario } of mensajesNuevos) {

    // 🛡️ REFUERZO DE SEGURIDAD: 
    // Si el mensaje viene del bot o de usuarios del sistema, ignorar por completo.
    if (usuario === BOT_USERNAME || usuario === "Morthemar" || usuario === "desconocido") {
        continue; 
    }

    const textoLower = texto.toLowerCase();

// --- MODO LIBRE (APERTO) ---
if (textoLower.includes("aperto")) {
  if (usuario === "SanKioto") {
    if (!modoLibre) {
      await guardarConfiguracion(true); // <--- Guarda en el archivo
      await enviarMensaje(page, "Las cadenas se han roto. Ahora escucho cada susurro en esta sala, mi Señor.");
    }
  } else {
    await enviarMensaje(page, `Lo siento ${usuario}, pero no tienes autoridad para liberar mis sentidos.`);
  }
  continue; 
}

// --- MODO CERRADO (CLAUSUS) ---
if (textoLower.includes("clausus")) {
  if (usuario === "SanKioto") {
    if (modoLibre) {
      await guardarConfiguracion(false); // <--- Guarda en el archivo
      await enviarMensaje(page, "He vuelto a las sombras. Solo responderé cuando invoquen mi nombre (boypy).");
    }
  } else {
    await enviarMensaje(page, `Mis cadenas solo obedecen a mi amo SanKioto, ${usuario}.`);
  }
  continue;
}

// BLOQUE TRADUCCIÓN mejorado
if (/traduce/i.test(texto)) {
  // Extraer idioma destino si el usuario lo indica (ej: "traduce Hello world a francés")
  const match = texto.match(/traduce\s+(.+?)(?:\s+a\s+(\w+))?$/i);
  if (match) {
    const frase = match[1];
    const idiomaDestino = match[2] || null; // null significa detectarlo automáticamente
    const traduccion = await traducirTexto(frase, idiomaDestino);
    if (traduccion) await enviarMensaje(page, traduccion);
  }
  continue; // evita que pase a Morthemar
}


        if (
          /dile a tu amo|dejale un mensaje a tu amo|avísale a tu amo|dile a sankioto/i.test(texto) &&
          !usuariosExcluidos.includes(usuario)
        ) {
          dejarMensaje(usuario, texto);
          await enviarMensaje(page, `Muy bien, ${usuario}, le daré tu mensaje a mi amo cuando regrese.`);
        }

// --- MENSAJERO (LEER MENSAJES) ---
        if (textoLower.includes("leer mensajes")) {
          // Validamos si el usuario es SanKioto
          if (usuario === "SanKioto") {
            const mensajesPendientes = obtenerMensajes();
            
            if (mensajesPendientes.length > 0) {
              for (const m of mensajesPendientes) {
                await enviarMensaje(page, `Mi Señor, ${m.de} dejó este mensaje para usted: "${m.mensaje}" (a las ${m.hora}).`);
              }
            } else {
              await enviarMensaje(page, "No hay mensajes nuevos en los pergaminos, mi Señor.");
            }
          } else {
            // Respuesta opcional si alguien más intenta usar el comando
            await enviarMensaje(page, `Lo siento ${usuario}, pero solo mi amo SanKioto puede acceder a los pergaminos privados.`);
          }
          
          continue; // Evita que el mensaje pase a la IA general
        }
}
///------------MODULO ANTI SPAM-------------
      await procesarAntiSpam({
        page,
        mensajesNuevos,
        enviarMensaje
      });
      ///---------TERMINA MODULO ANTI SPAM-----

      // === AÑADE ESTE BLOQUE JUSTO AQUÍ PARA DEFINIR LA VARIABLE ===
      const mensajesParaIA = mensajesNuevos.map(m => {
  // Si es modo libre, le ponemos una marca interna 'responderSiOSi'
  if (modoLibre && m.usuario !== BOT_USERNAME) {
    return { ...m, responderSiOSi: true }; 
  }
  return m;
});

      ///---------TERMINA MODULO ANTI SPAM-----

      await procesarMensajesMorthemar({
        page,
	mensajes: mensajesParaIA,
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
      });
      await delay(2000);
    } catch (error) {
      console.error('❌ Error en ciclo principal:', error.message);
      await delay(5000);
    }
  }
}

// --- Reinicio programado a una hora específica (3:00 AM) ---
function programarReinicioEspecifico(horaDestino, minutoDestino) {
    const ahora = new Date();
    const proximoReinicio = new Date();

    // Configuramos para que sea a las 3:00 AM
    proximoReinicio.setHours(horaDestino, minutoDestino, 0, 0);

    // Si ya pasaron las 2:00 AM hoy, lo programamos para mañana
    if (proximoReinicio <= ahora) {
        proximoReinicio.setDate(proximoReinicio.getDate() + 1);
    }

    const tiempoRestante = proximoReinicio - ahora;

    console.log(`[Reloj] Próximo reinicio programado para: ${proximoReinicio.toLocaleString()}`);
    console.log(`[Reloj] Morthemar se cerrará en ${(tiempoRestante / 1000 / 60 / 60).toFixed(2)} horas.`);

    setTimeout(() => {
        console.log("🔄 Hora de mantenimiento alcanzada (3:00 AM). Cerrando proceso...");
        process.exit(0); // Esto hace que el .bat lo vuelva a iniciar
    }, tiempoRestante);
}

// Ejecutamos la función (3 = Hora, 0 = Minutos)
programarReinicioEspecifico(2, 0);

iniciarBot();

const chokidar = require('chokidar');

const watcher = chokidar.watch([
  path.join(__dirname, 'index.js'),
  path.join(__dirname, 'respuestas.js'),
  path.join(__dirname, 'registros.js'),
  path.join(__dirname, 'registro.js'),
  path.join(__dirname, 'mensajero.js')
], {
  persistent: true,
  ignoreInitial: true
});

watcher.on('change', (filePath) => {
  console.log(`🔄 Cambio detectado en: ${filePath}. Reiniciando Morthemar...`);
  process.exit(0);
});
