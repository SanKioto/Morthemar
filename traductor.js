// traductor.js
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

async function traducirTexto(texto, idiomaDestino = "español") {
  try {
    const prompt = `Traduce exactamente este texto al idioma ${idiomaDestino}, sin agregar comentarios ni notas de autor. Texto: "${texto}"`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("❌ Error en Gemini (Traductor):", error.message);
    return texto; // Si falla, devuelve el texto original
  }
}

module.exports = { traducirTexto };