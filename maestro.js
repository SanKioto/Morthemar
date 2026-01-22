const fs = require('fs');
const path = require('path');

// Carpeta donde están los HTML originales (para plantilla_maestro.html)
const carpeta = path.join(__dirname, 'registros', 'usuarios');

// Verificar que exista la carpeta original
if (!fs.existsSync(carpeta)) {
    console.error(`La carpeta no existe: ${carpeta}`);
    process.exit(1);
}

// Función para generar el HTML maestro
function generarMaestro() {
    const archivos = fs.readdirSync(carpeta).filter(f => f.endsWith('.html'));

    let html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Diario Maestro Oscuro</title>
<style>
body { font-family: Arial, sans-serif; margin: 20px; background-color: #121212; color: #e0e0e0; }
h1 { text-align: center; margin-bottom: 30px; color: #ffffff; }
.container { display: flex; flex-wrap: wrap; gap: 15px; justify-content: center; }
.card { display: block; padding: 15px 25px; background-color: #1e1e1e; border-radius: 10px; text-decoration: none; color: #e0e0e0; font-weight: bold; box-shadow: 0 2px 5px rgba(0,0,0,0.5); transition: all 0.2s; }
.card:hover { background-color: #333333; transform: translateY(-3px); }
</style>
</head>
<body>
<h1>Diario Maestro Oscuro</h1>
<div class="container">
`;

    archivos.forEach(file => {
        const rutaRelativa = path.join('registros', 'usuarios', file).replace(/\\/g, '/');
        const nombre = path.parse(file).name;
        html += `<a class="card" href="${rutaRelativa}" target="_blank">${nombre}</a>\n`;
    });

    html += `</div></body></html>`;

    const salida = path.join(__dirname, 'plantilla_maestro.html');
    fs.writeFileSync(salida, html);
//     console.log(`Se generó plantilla_maestro.html con estilo oscuro y ${archivos.length} archivos.`);
}

// Generar inicialmente
generarMaestro();

// Observar la carpeta original y actualizar automáticamente
fs.watch(carpeta, { persistent: true }, (eventType, filename) => {
    if (filename && filename.endsWith('.html')) {
//         console.log(`Cambio detectado: ${filename} (${eventType})`);
        generarMaestro();
    }
});

console.log('Observando la carpeta registros/usuarios para actualizaciones...');
