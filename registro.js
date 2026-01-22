const fs = require('fs');
const path = require('path');

const USERS_JSON_FILE = path.join(__dirname, 'usuarios.json');
const CHAT_LOG_DIR = path.join(__dirname, 'registros', 'chats');
const USERS_LOG_DIR = path.join(__dirname, 'registros', 'usuarios');

const mapaUsuarios = new Map();
const ingresosRegistrados = new Set();
const mensajesJSONRegistrados = new Set();

// Definir BOT_USERNAME para evitar errores
const BOT_USERNAME = "Morthemar";

// Crea las carpetas si no existen
if (!fs.existsSync(CHAT_LOG_DIR)) fs.mkdirSync(CHAT_LOG_DIR, { recursive: true });
if (!fs.existsSync(USERS_LOG_DIR)) fs.mkdirSync(USERS_LOG_DIR, { recursive: true });

// --- Inicializar archivo JSON si no existe ---
if (!fs.existsSync(USERS_JSON_FILE)) {
    fs.writeFileSync(USERS_JSON_FILE, JSON.stringify({}, null, 2), 'utf8');
    console.log("✅ Archivo usuarios.json creado en:", USERS_JSON_FILE);
}

// --- Funciones JSON ---
function cargarUsuariosJSON() {
    try {
        const data = fs.readFileSync(USERS_JSON_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error leyendo usuarios.json:", err);
        return {};
    }
}

function guardarUsuariosJSON(usuarios) {
    try {
        fs.writeFileSync(USERS_JSON_FILE, JSON.stringify(usuarios, null, 2), 'utf8');
    } catch (err) {
        console.error("Error guardando usuarios.json:", err);
    }
}

// --- Nueva función con nombreBase ---
function registrarUsuarioJSON(nombrePantalla, nombreBase, nombreUnico, avatarUrl) {
    let usuarios = cargarUsuariosJSON();

    if (!usuarios[nombreUnico]) {
        usuarios[nombreUnico] = { nombrePantalla, nombreBase, avatarUrl, count: 1 };
    } else {
        usuarios[nombreUnico].count++;
        usuarios[nombreUnico].nombrePantalla = nombrePantalla;
        usuarios[nombreUnico].nombreBase = nombreBase;
        usuarios[nombreUnico].avatarUrl = avatarUrl;
    }

    guardarUsuariosJSON(usuarios);
    console.log(`✅ Usuario ${nombrePantalla} (${nombreBase}) registrado/actualizado en usuarios.json`);
}

////----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// --- Logs de chats y usuarios ---
function getChatLogFile() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(CHAT_LOG_DIR, `${año}-${mes}-${dia}_chat.txt`);
}

function getUsersLogFile() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(USERS_LOG_DIR, `${año}-${mes}-${dia}_usuarios.txt`);
}

const mensajesRegistrados = new Set();
const usuariosRegistrados = new Set();

////----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// ╔══════════════════════════════════════════════════════╗
// ║                        BLOQUE: REGISTRO DE CHATS TXT                     ║
// ╚══════════════════════════════════════════════════════╝


function registrarConversacionTXT(usuario, texto) {
    if (!texto) return;

    const IGNORAR_USUARIOS_CHAT = [
        "SKB", "SKB20", "Lhuna", "Lhuna (BOT)", "Lhuna BOT",
        "desconocido", "Tu", "tú", "user-384176164",
        "Morthemar", "boypy", "Guest_SKB20", "[BOT] Guest_SKB20"
    ];
    if (IGNORAR_USUARIOS_CHAT.includes(usuario)) return;
    if (texto.includes('se ha unido al chat') || texto.includes('ha salido del chat')) return;

    const key = usuario + texto;
    if (mensajesRegistrados.has(key)) return;
    mensajesRegistrados.add(key);

    const timestamp = new Date().toLocaleString('es-MX', { hour12: false });
    const esBot = usuario === BOT_USERNAME ? "[BOT]" : "[USER]";
    const linea = `[${timestamp}] ${esBot} ${usuario}: ${texto}\n`;

    fs.appendFileSync(getChatLogFile(), linea, 'utf8');
}


////----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// ╔══════════════════════════════════════════════════════╗
// ║                     BLOQUE: REGISTRO DE USUARIOS TXT                     ║
// ╚══════════════════════════════════════════════════════╝

function registrarUsuario(usuario) {
    if (!usuario) return;
    
    // misma restricción que en registrarConversacion
    const IGNORAR_USUARIOS_CHAT = ["SKB", "SKB20", "Lhuna", "Lhuna (BOT)", "Lhuna BOT", "desconocido", "Tu", "tú", "user-384176164", "Morthemar", "boypy", "Guest_SKB20", "[BOT] Guest_SKB20"];
    if (IGNORAR_USUARIOS_CHAT.includes(usuario)) return;

    if (usuario === BOT_USERNAME || usuariosRegistrados.has(usuario)) return;
    usuariosRegistrados.add(usuario);

    const timestamp = new Date().toLocaleString('es-MX', { hour12: false });
    const linea = `[${timestamp}] [USER] ${usuario} se ha unido al chat\n`;
    fs.appendFileSync(getUsersLogFile(), linea, 'utf8');
}

////----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// ╔══════════════════════════════════════════════════════╗
// ║                     BLOQUE: REGISTRO DE USUARIOS HTML                    ║
// ╚══════════════════════════════════════════════════════╝


// --- HTML diario ---
if (!fs.existsSync(USERS_LOG_DIR)) fs.mkdirSync(USERS_LOG_DIR, { recursive: true });

// Carpeta específica para chats
const CHATS_DIR = path.join(__dirname, 'registros', 'chats'); // <-- ahora registros/chats
if (!fs.existsSync(CHATS_DIR)) fs.mkdirSync(CHATS_DIR, { recursive: true });

const usuariosRecientes = new Set();

// --- Función para obtener la ruta del JSON diario de usuarios ---
function getJsonDailyPath() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(USERS_LOG_DIR, `${año}-${mes}-${dia}_usuarios.json`);
}

// --- Cargar JSON diario de usuarios ---
function cargarUsuariosJSON() {  
    const archivoDiario = getJsonDailyPath();
    if (!fs.existsSync(archivoDiario)) return {}; 
    const data = fs.readFileSync(archivoDiario, 'utf8');
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error('Error al leer JSON diario:', e);
        return {};
    }
}

// --- Registrar usuario en JSON diario ---
function registrarUsuarioJSON(nombrePantalla, nombreBase, nombreUnico, avatarUrl) {
    const usuarios = cargarUsuariosJSON();

    if (!usuarios[nombreUnico]) {
        usuarios[nombreUnico] = { nombrePantalla, nombreBase, avatarUrl, count: 1 };
    } else {
        usuarios[nombreUnico].count += 1;
    }

    fs.writeFileSync(getJsonDailyPath(), JSON.stringify(usuarios, null, 2), 'utf8');
}

// --- Generar HTML diario de usuarios ---
function generarHTMLLibroDiario() {
    const usuarios = cargarUsuariosJSON();
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const BOOK_HTML_FILE_DAILY = path.join(USERS_LOG_DIR, `${año}-${mes}-${dia}_usuarios.html`);

    let html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Usuarios del chat - ${año}-${mes}-${dia}</title>
<style>
body { font-family: Arial, sans-serif; background: #1c1c1c; color: #fff; }
.container { display: flex; flex-wrap: wrap; gap: 15px; padding: 20px; }
.usuario { display: flex; flex-direction: column; align-items: center; width: 120px; transition: transform 0.2s; }
.usuario img { width: 80px; height: 80px; border-radius: 50%; border: 2px solid gold; cursor: pointer; }
.usuario img.recent { border: 3px solid lime; transform: scale(1.05); }
.nombre { margin-top: 5px; text-align: center; font-size: 0.9em; }
.nombre-pantalla { font-weight: bold; }
.nombre-base { font-size: 0.8em; color: #aaa; }
.count { font-size: 0.8em; color: #ffd700; }
button.regchat { margin-top: 5px; padding: 3px 6px; font-size: 0.8em; border: none; border-radius: 6px; cursor: pointer; background: #444; color: #fff; }
button.regchat:hover { background: #666; }
</style>
</head>
<body>
<h1>Usuarios del chat - ${año}-${mes}-${dia}</h1>
<div class="container">`;

    for (const nombreUnico in usuarios) {
        const u = usuarios[nombreUnico];
        const recentClass = usuariosRecientes.has(nombreUnico) ? 'recent' : '';
        html += `<div class="usuario">
<a href="https://es.imvu.com/next/av/${u.nombreBase}/" target="_blank">
<img src="${u.avatarUrl}" title="${u.nombrePantalla}" class="${recentClass}">
</a>
<div class="nombre">
  <div class="nombre-pantalla">${u.nombrePantalla}</div>
  <div class="nombre-base">${u.nombreBase}</div>
</div>
<div class="count">Ingresos: ${u.count}</div>
<button class="regchat" onclick="
(function() {
    const nombres = ['${u.nombrePantalla}', '${nombreUnico}']; // primero intenta nombre de pantalla, luego user ID
    const fecha = '${año}-${mes}-${dia}';
    for (let i = 0; i < nombres.length; i++) {
        const ruta = '../chats/registro_chat_' + nombres[i] + '_' + fecha + '.html';
        try {
            const win = window.open(ruta, '_blank');
            if (win) break;
        } catch(e){}
    }
})()
">RegChat</button>


</div>`;
    }

    html += `</div>
</body>
</html>`;

    fs.writeFileSync(BOOK_HTML_FILE_DAILY, html, 'utf8');
    usuariosRecientes.clear();
//     console.log(`✅ Libro HTML diario actualizado: ${BOOK_HTML_FILE_DAILY}`);
}

// --- Registrar usuario completo ---
function registrarUsuarioCompleto(nombrePantalla, nombreBase, nombreUnico, avatarUrl) {
    registrarUsuarioJSON(nombrePantalla, nombreBase, nombreUnico, avatarUrl);
    usuariosRecientes.add(nombreUnico);
    generarHTMLLibroDiario();
}

// --- BLOQUE: Registro de chat en JSON diario en la carpeta registros/chats ---
if (!fs.existsSync(CHATS_DIR)) fs.mkdirSync(CHATS_DIR, { recursive: true });

// --- Función para obtener la ruta del JSON diario de chat ---
function getChatLogDailyPath() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(CHATS_DIR, `${año}-${mes}-${dia}_chat.json`);
}

// --- Función para registrar un mensaje en el JSON diario de chat ---
function registrarConversacion(usuario, texto) {
    if (!texto) return; // ignorar mensajes vacíos

    const IGNORAR_USUARIOS_CHAT = ["SKB", "SKB20", "Lhuna", "Guest_SKB20", "Lhuna (BOT)", "Lhuna BOT", "desconocido", "Tu", "tú", "user-384176164", "Morthemar", "boypy", "(BOT) Lhuna"];
    if (IGNORAR_USUARIOS_CHAT.includes(usuario)) return; // ignorar usuarios no deseados

    const key = usuario + texto;
    if (mensajesJSONRegistrados.has(key)) return; // ya registrado
    mensajesJSONRegistrados.add(key);

    const archivoChat = getChatLogDailyPath();
    let chatLog = [];

    if (fs.existsSync(archivoChat)) {
        try {
            chatLog = JSON.parse(fs.readFileSync(archivoChat, 'utf8'));
        } catch (e) {
            console.error("Error leyendo JSON de chat:", e);
            chatLog = [];
        }
    }

    chatLog.push({
        usuario,
        texto,
        timestamp: new Date().toISOString()
    });

    fs.writeFileSync(archivoChat, JSON.stringify(chatLog, null, 2), 'utf8');

    // --- Integración: generar HTML por usuario cada vez que se registre un mensaje ---
    generarHTMLRegistroChatPorUsuario(usuario);
}

// --- Función para generar HTML de registro de chat por usuario ---
function generarHTMLRegistroChatPorUsuario(usuarioSeleccionado) {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    const archivoChat = path.join(CHATS_DIR, `${año}-${mes}-${dia}_chat.json`);
    let chatLog = [];

    if (fs.existsSync(archivoChat)) {
        try {
            chatLog = JSON.parse(fs.readFileSync(archivoChat, 'utf8'));
        } catch (e) {
            console.error('Error leyendo chat_log.json:', e);
        }
    }

    const REGCHAT_HTML_FILE = path.join(CHATS_DIR, `registro_chat_${usuarioSeleccionado}_${año}-${mes}-${dia}.html`);

    let html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Registro de chat - ${usuarioSeleccionado}</title>
<style>
body { font-family: Arial, sans-serif; background: #111; color: #fff; padding: 20px; }
h1 { text-align: center; }
.log { margin-top: 20px; }
.mensaje { border-bottom: 1px solid #333; padding: 5px; }
.usuario { font-weight: bold; color: #ffd700; }
.texto { margin-left: 10px; color: #ddd; }
</style>
</head>
<body>
<h1>Registro de chat de ${usuarioSeleccionado}</h1>
<div id="log" class="log"></div>

<script>
const chatLog = ${JSON.stringify(chatLog)};
const logDiv = document.getElementById('log');
const mensajes = chatLog.filter(m => m.usuario === "${usuarioSeleccionado}");

if (mensajes.length === 0) {
    logDiv.innerHTML = '<p>No hay mensajes para este usuario.</p>';
} else {
    mensajes.forEach(m => {
        const div = document.createElement('div');
        div.className = 'mensaje';
        div.innerHTML = '<span class="usuario">' + m.usuario + ':</span>' + '<span class="texto">' + m.texto + '</span>';
        logDiv.appendChild(div);
    });
}
</script>
</body>
</html>`;

    fs.writeFileSync(REGCHAT_HTML_FILE, html, 'utf8');
    ///console.log(`✅ Registro de chat HTML generado para ${usuarioSeleccionado}: ${REGCHAT_HTML_FILE}`); //CON ESTO SE REGISTRA EN LA CONSOLA LA CREACION/MODIFICACION DEL REGISTRO DIARIO POR USUARIO
}

////----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


// --- Funciones auxiliares sin cambios ---
async function enviarMensaje(page, texto) {
    const textareaSelector = 'textarea.input-text.no-focus';
    const botonEnviarSelector = 'button.btn.btn-small.btn-ghost.btn-strokeless.btn-send';

    await page.evaluate((selector, texto) => {
        const textarea = document.querySelector(selector);
        if (textarea) {
            textarea.value = texto;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }, textareaSelector, texto);

    await page.evaluate(selector => {
        const btn = document.querySelector(selector);
        if (btn) {
            btn.disabled = false;
            btn.click();
        }
    }, botonEnviarSelector);

    registrarConversacion(BOT_USERNAME, texto);
}


// --- Resto del código sigue igual ---
async function irAlUsuario(page, nombreUsuario) {
    try {
        const coords = await page.evaluate((user) => {
            const avatares = Array.from(document.querySelectorAll('.avatar, .player'));
            for (const avatar of avatares) {
                const nombre = avatar.querySelector('.cs2-name')?.innerText.trim();
                if (nombre === user) {
                    const rect = avatar.getBoundingClientRect();
                    return { x: rect.left, y: rect.top };
                }
            }
            return null;
        }, nombreUsuario);

        if (!coords) return;
        await page.mouse.click(coords.x, coords.y);
    } catch (err) {
        console.error("Error al mover al bot usando el DOM:", err);
    }
}


async function escucharMensajes(page) {
    while (true) {
        try {
            const mensajes = await page.evaluate(() => {
                return Array.from(document.querySelectorAll('.cs2-msg')).map(el => {
                    let usuario = el.querySelector('.cs2-name')?.innerText?.trim();
                    const texto = el.querySelector('.cs2-text')?.innerText?.trim() || "";

                    if (!usuario && el.dataset.id) {
                        const match = el.dataset.id.match(/user-(\d+)/);
                        if (match) usuario = `user-${match[1]}`;
                    }
                    if (!usuario) usuario = "desconocido";

                    let avatarUrl = el.querySelector('.cs2-thumb img')?.src || 
                                    el.querySelector('img.cs2-thumb')?.src || '';

                    return { texto, usuario, avatarUrl };
                });
            });

            for (const m of mensajes) {
                const nombreUnico = m.usuario;
                const avatarUrl = m.avatarUrl || '';

                const frasesSistema = [
                    'está en el chat',
                    'estan en el chat',
                    'se ha unido al chat',
                    'ha salido del chat',
                    'ha abandonado el chat'
                ];

                const esIngreso = frasesSistema.some(frase => m.texto.includes(frase));

                if (esIngreso) {
                    const nombrePantalla = m.texto
                        .replace('está en el chat', '')
                        .replace('estan en el chat', '')
                        .replace('se ha unido al chat','')
                        .replace('ha salido del chat','')
                        .replace('ha abandonado el chat','')
                        .trim();

                    mapaUsuarios.set(nombreUnico, nombrePantalla);

                    if (!usuariosRegistrados.has(nombreUnico)) {
                        usuariosRegistrados.add(nombreUnico);
                        const timestamp = new Date().toLocaleString('es-MX', { hour12: false });
                        const linea = `[${timestamp}] [USER] ${nombrePantalla} se ha unido al chat\n`;
                        fs.appendFileSync(getUsersLogFile(), linea, 'utf8');
                    }

                    const ingresoId = nombreUnico + m.texto;
                    if (!ingresosRegistrados.has(ingresoId)) {
                        ingresosRegistrados.add(ingresoId);
                        registrarUsuarioCompleto(nombrePantalla, nombreUnico, nombreUnico, avatarUrl);
                    }
                    continue;
                }

                const nombreParaChat = mapaUsuarios.get(nombreUnico) || nombreUnico;
                registrarConversacionTXT(nombreParaChat, m.texto);  // Para TXT
		registrarConversacion(nombreParaChat, m.texto);     // Para JSON diario y HTML

            }
        } catch (err) {
            console.error("Error al procesar mensajes:", err);
        }
    }
}



module.exports = {
    cargarUsuariosJSON,
    guardarUsuariosJSON,
    registrarUsuarioJSON,
    getChatLogFile,
    getUsersLogFile,
    registrarConversacionTXT,
    registrarUsuario,
    getJsonDailyPath,
    generarHTMLLibroDiario,
    registrarUsuarioCompleto,
    getChatLogDailyPath,
    registrarConversacion,
    generarHTMLRegistroChatPorUsuario,
    enviarMensaje,
    irAlUsuario,
    escucharMensajes  // <-- agregar aquí
};
