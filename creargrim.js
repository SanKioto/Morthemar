import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { glob } from 'glob';
import { readFile } from 'fs/promises';
import { Document, Packer } from 'docx';
import mammoth from 'mammoth';

// Obtener el directorio actual en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Rutas
const inputDir = "C:/Users/SanKioto/Downloads/Grimorio";
const outputPath = "C:/Users/SanKioto/Downloads/Grimorio/bot-py/bot-v4/grimorio.json";

// Función para generar el ID desde el nombre del archivo
const generarIdDesdeNombre = (nombreArchivo) => {
  return nombreArchivo
    .toLowerCase()
    .replace(/\.docx$/, '')
    .replace(/ /g, '_')
    .replace(/[^\w_]/g, '');
};

const extraerTexto = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value.trim();
  } catch (error) {
    console.error(`Error al leer ${filePath}:`, error.message);
    return '';
  }
};

const crearGrimorioJson = async () => {
  try {
    const archivos = await glob(`${inputDir}/*.docx`);

    const documentos = [];
    for (const filePath of archivos) {
      const fileName = path.basename(filePath);
      const titulo = fileName.replace(/\.docx$/, '').replace(/_/g, ' ');
      const contenido = await extraerTexto(filePath);

      documentos.push({
        id: generarIdDesdeNombre(fileName),
        titulo: titulo,
        contenido: contenido
      });
    }

    // Guardar en JSON
    await fs.writeFile(outputPath, JSON.stringify(documentos, null, 2), 'utf-8');
    console.log(`✅ Archivo grimorio.json generado en ${outputPath}`);
  } catch (err) {
    console.error("❌ Error al crear el grimorio:", err);
  }
};

crearGrimorioJson();
