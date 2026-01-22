// ia_gemini.js
require('dotenv').config();
const https = require('https');

async function generarRespuestaIA(prompt) {
  return new Promise((resolve) => {
    // CONFIGURACIÓN MANUAL DE API KEY (No lee del .env)
    const apiKey = "AQUI PONEMOS EL API KEY"; 

    // Mantenemos la URL que tu cuenta reconoció
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const body = JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }]
    });

    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    };

    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          
          // Validación más robusta de la respuesta
          if (response.candidates && 
              response.candidates[0].content && 
              response.candidates[0].content.parts && 
              response.candidates[0].content.parts[0].text) {
            
            resolve(response.candidates[0].content.parts[0].text.trim());
          } else if (response.error) {
            console.error("❌ Error de Google:", response.error.message);
            resolve("Las sombras informan de un error: " + response.error.message);
          } else {
            // Log para debug si la estructura cambia
            console.log("⚠️ Estructura inesperada:", JSON.stringify(response));
            resolve("El oráculo está confuso, pero sigue en pie.");
          }
        } catch (e) {
          console.error("❌ Error parseando JSON:", e.message);
          resolve("El mensaje se ha disuelto en el vacío místico.");
        }
      });
    });

    req.on('error', (e) => {
      console.error("❌ Error de red:", e.message);
      resolve("La conexión con el Inframundo se ha desvanecido.");
    });

    req.write(body);
    req.end();
  });
}

module.exports = { generarRespuestaIA };
