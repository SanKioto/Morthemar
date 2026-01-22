// registros.js
const fs = require('fs');
const path = require('path');

// --- Configuración de directorios ---
const LOG_DIR = path.join(__dirname, 'registros');
const CHAT_LOG_DIR = path.join(LOG_DIR, 'chats');
const USERS_LOG_DIR = path.join(LOG_DIR, 'usuarios'); 
const USERS_JSON_FILE = path.join(USERS_LOG_DIR, 'usuarios.json');

const mensajesRegistrados = new Set();
const usuariosRegistrados = new Set();
const mensajesJSONRegistrados = new Set();
const usuariosRecientes = new Set();

// --- Crear carpetas si no existen ---
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
if (!fs.existsSync(CHAT_LOG_DIR)) fs.mkdirSync(CHAT_LOG_DIR, { recursive: true });
if (!fs.existsSync(USERS_LOG_DIR)) fs.mkdirSync(USERS_LOG_DIR, { recursive: true });

// --- Inicializar JSON si no existe ---
if (!fs.existsSync(USERS_JSON_FILE)) {
    fs.writeFileSync(USERS_JSON_FILE, JSON.stringify({}, null, 2), 'utf8');
}

// --- Funciones auxiliares para archivos JSON ---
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

// --- Función para obtener datos de usuario desde mensaje ---
function obtenerDatosUsuarioDesdeMensaje(mensaje) {
    // mensaje: {usuario, texto, avatarUrl}
    let nombreUnico = mensaje.usuario;
    let nombrePantalla = mensaje.texto || mensaje.usuario;
    let nombreBase = nombreUnico;
    let avatarUrl = mensaje.avatarUrl || '';

    return { nombrePantalla, nombreBase, nombreUnico, avatarUrl };
}

// --- Registro de chats TXT ---
function getChatLogFile() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(CHAT_LOG_DIR, `${año}-${mes}-${dia}_chat.txt`);
}

function registrarConversacionTXT(usuario, texto) {
    if (!texto) return;
    const IGNORAR_USUARIOS_CHAT = [
        "SKB", "SKB20", "Lhuna", "Lhuna (BOT)", "Lhuna BOT",
        "desconocido", "Tu", "tú", "user-384176164",
        "Morthemar", "boypy"
    ];
    if (IGNORAR_USUARIOS_CHAT.includes(usuario)) return;

    const key = usuario + texto;
    if (mensajesRegistrados.has(key)) return;
    mensajesRegistrados.add(key);

    const timestamp = new Date().toLocaleString('es-MX', { hour12: false });
    const linea = `[${timestamp}] [USER] ${usuario}: ${texto}\n`;
    fs.appendFileSync(getChatLogFile(), linea, 'utf8');
}

// --- Registro de usuarios TXT ---
function getUsersLogFile() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(USERS_LOG_DIR, `${año}-${mes}-${dia}_usuarios.txt`);
}

function registrarUsuario(usuario) {
    if (!usuario) return;
    const IGNORAR_USUARIOS_CHAT = ["SKB", "SKB20", "Lhuna", "Lhuna (BOT)", "Lhuna BOT", "desconocido", "Tu", "tú", "user-384176164", "Morthemar", "boypy"];
    if (IGNORAR_USUARIOS_CHAT.includes(usuario)) return;
    if (usuariosRegistrados.has(usuario)) return;
    usuariosRegistrados.add(usuario);

    const timestamp = new Date().toLocaleString('es-MX', { hour12: false });
    const linea = `[${timestamp}] [USER] ${usuario} se ha unido al chat\n`;
    fs.appendFileSync(getUsersLogFile(), linea, 'utf8');
}

// --- Registro de usuarios JSON diario ---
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
}

// --- Registro de chats JSON diario ---
function getChatLogDailyPath() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return path.join(CHAT_LOG_DIR, `${año}-${mes}-${dia}_chat.json`);
}

function registrarConversacion(usuario, texto) {
    if (!texto) return;

    const key = usuario + texto;
    if (mensajesJSONRegistrados.has(key)) return;
    mensajesJSONRegistrados.add(key);

    const archivoChat = getChatLogDailyPath();
    let chatLog = [];
    if (fs.existsSync(archivoChat)) {
        try { chatLog = JSON.parse(fs.readFileSync(archivoChat, 'utf8')); } 
        catch(e){ chatLog = []; }
    }
    chatLog.push({ usuario, texto, timestamp: new Date().toISOString() });
    fs.writeFileSync(archivoChat, JSON.stringify(chatLog, null, 2), 'utf8');

    // Generar HTML por usuario
    generarHTMLRegistroChatPorUsuario(usuario);
}

// --- Registro de chat por usuario HTML ---
const CHATS_DIR = path.join(CHAT_LOG_DIR);
if (!fs.existsSync(CHATS_DIR)) fs.mkdirSync(CHATS_DIR, { recursive: true });

function generarHTMLRegistroChatPorUsuario(usuarioSeleccionado) {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    const archivoChat = path.join(CHATS_DIR, `${año}-${mes}-${dia}_chat.json`);
    let chatLog = [];
    if (fs.existsSync(archivoChat)) {
        try { chatLog = JSON.parse(fs.readFileSync(archivoChat, 'utf8')); } catch(e){ chatLog = []; }
    }

    const REGCHAT_HTML_FILE = path.join(CHATS_DIR, `registro_chat_${usuarioSeleccionado}_${año}-${mes}-${dia}.html`);
    let html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>Registro de chat - ${usuarioSeleccionado}</title>
<style>
body { font-family: Arial, sans-serif; background: #111; color: #fff; padding: 20px; }
h1 { text-align: center; }
.log { margin-top: 20px; }
.mensaje { border-bottom: 1px solid #333; padding: 5px; }
.usuario { font-weight: bold; color: #ffd700; }
.texto { margin-left: 10px; color: #ddd; }
</style></head><body>
<h1>Registro de chat de ${usuarioSeleccionado}</h1>
<div id="log" class="log"></div>
<script>
const chatLog = ${JSON.stringify(chatLog)};
const logDiv = document.getElementById('log');
const mensajes = chatLog.filter(m => m.usuario === "${usuarioSeleccionado}");
if (mensajes.length === 0) { logDiv.innerHTML = '<p>No hay mensajes para este usuario.</p>'; } 
else { mensajes.forEach(m => {
    const div = document.createElement('div'); div.className = 'mensaje';
    div.innerHTML = '<span class="usuario">' + m.usuario + ':</span>' + '<span class="texto">' + m.texto + '</span>';
    logDiv.appendChild(div); });
}
</script></body></html>`;

    fs.writeFileSync(REGCHAT_HTML_FILE, html, 'utf8');
}

// --- Registro de usuarios HTML diario ---
function generarHTMLLibroDiario() {
    const usuarios = cargarUsuariosJSON();
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const BOOK_HTML_FILE_DAILY = path.join(USERS_LOG_DIR, `${año}-${mes}-${dia}_usuarios.html`);

    let html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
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
</style></head><body>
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
    const nombres = ['${u.nombrePantalla}', '${nombreUnico}']; 
    const fecha = '${año}-${mes}-${dia}';
    for (let i = 0; i < nombres.length; i++) {
        const ruta = '../chats/registro_chat_' + nombres[i] + '_' + fecha + '.html';
        try { const win = window.open(ruta, '_blank'); if (win) break; } catch(e){}
    }
})()
">RegChat</button>
</div>`;
    }

    html += `</div></body></html>`;
    fs.writeFileSync(BOOK_HTML_FILE_DAILY, html, 'utf8');
    usuariosRecientes.clear();
}

// --- Registrar usuario completo (JSON + HTML diario) ---
function registrarUsuarioCompleto(nombrePantalla, nombreBase, nombreUnico, avatarUrl) {
    registrarUsuarioJSON(nombrePantalla, nombreBase, nombreUnico, avatarUrl);
    usuariosRecientes.add(nombreUnico);
    generarHTMLLibroDiario();
}

// --- Exportar funciones para otro bot ---
module.exports = {
    registrarConversacionTXT,
    registrarConversacion,
    generarHTMLRegistroChatPorUsuario,
    registrarUsuario,
    registrarUsuarioJSON,
    generarHTMLLibroDiario,
    registrarUsuarioCompleto,
    obtenerDatosUsuarioDesdeMensaje
};
