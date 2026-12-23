// Copia a www/ solo lo que necesita el juego para empaquetarlo con Capacitor (APK).
// Sin js/assets.js: la app se sirve por https://localhost y carga las imágenes sueltas.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
const ENTRIES = ['index.html', 'manifest.webmanifest', 'css', 'js', 'assets'];
const SKIP = new Set([path.join(root, 'js', 'assets.js')]);

fs.rmSync(out, { recursive: true, force: true });
for (const entry of ENTRIES) {
    fs.cpSync(path.join(root, entry), path.join(out, entry), {
        recursive: true,
        filter: src => !SKIP.has(src),
    });
}
console.log('www/ listo');
