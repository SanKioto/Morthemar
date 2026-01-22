// antispam.js

const frasesSpam = [
  "Private Room Viewer → Available Now",
  "private room viewer",
  "check my profile",
  "dm me for"
];

function esSpam(mensaje) {
  const texto = mensaje.toLowerCase();
  return frasesSpam.some(frase => texto.includes(frase.toLowerCase()));
}

/**
 * Expulsa a un usuario siguiendo los pasos correctos del DOM:
 * 1. Clic en el nombre del usuario
 * 2. Abrir ventana pop y seleccionar "Quitar"
 * 3. Confirmar expulsión
 * 4. Cerrar ventana pop
 */
async function expulsarUsuario(page, usuario) {
  try {
    // Paso 1: Clic en el nombre del usuario para abrir menú
    await page.evaluate((usuario) => {
      const elementos = Array.from(document.querySelectorAll('.cs2-msg'));
      const target = elementos.find(el => {
        const nombre = el.querySelector('.cs2-name')?.innerText.trim();
        return nombre === usuario;
      });
      if (target) {
        const nombreElem = target.querySelector('.cs2-name');
        if (nombreElem) nombreElem.click();
      }
    }, usuario);

    // Esperar que la ventana pop de usuario aparezca
    await page.waitForSelector('li.Quitar', { timeout: 2000 });

    // Paso 2: Clic en "Quitar" dentro de la ventana pop
    await page.click('li.Quitar');

    // Esperar el botón de confirmación y hacer clic
    await page.waitForSelector('button[data-confirm="yes"]', { timeout: 2000 });
    await page.click('button[data-confirm="yes"]');

    // Paso 3: Cerrar ventana pop
    await page.waitForSelector('svg.icon-uikit_common_clear', { timeout: 2000 });
    await page.click('svg.icon-uikit_common_clear');

    console.log(`🚫 Usuario expulsado por spam: ${usuario}`);
  } catch (error) {
    console.error(`❌ Error expulsando usuario ${usuario}:`, error.message);
  }
}

/**
 * Procesa mensajes y expulsa a los spammers detectados
 * @param {object} params
 * @param {object} params.page - Página Puppeteer
 * @param {Array} params.mensajesNuevos - Lista de { texto, usuario }
 * @param {Function} params.enviarMensaje - Función para enviar mensajes al chat
 */
async function procesarAntiSpam({ page, mensajesNuevos, enviarMensaje }) {
  const usuariosExcluidos = ["Guest_boypy", "Morthemar", "desconocido"];

  for (const { texto, usuario } of mensajesNuevos) {
    if (usuariosExcluidos.includes(usuario)) continue;

    if (esSpam(texto)) {
      await expulsarUsuario(page, usuario);
      await enviarMensaje(page, `🚫 ${usuario}, el Inframundo no tolera el spam. Has sido expulsado.`);
      continue;
    }
  }
}

module.exports = {
  procesarAntiSpam
};
