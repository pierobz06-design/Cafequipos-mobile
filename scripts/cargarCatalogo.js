// Carga los productos de scripts/productos.json en la coleccion "productos".
// Uso:
//   node scripts/cargarCatalogo.js <projectId> --emulador   (emulador local)
//   node scripts/cargarCatalogo.js <projectId>              (proyecto real)
// Para el proyecto real primero hay que iniciar sesion con: npx firebase-tools login
// Si el producto ya existe se reemplaza, no se duplica.

const fs = require('fs');
const os = require('os');
const path = require('path');

const [projectId, opcion] = process.argv.slice(2);
if (!projectId) {
  console.error('Falta el projectId. Ej: node scripts/cargarCatalogo.js cafequipos-mobile');
  process.exit(1);
}
const emulador = opcion === '--emulador';

const base = emulador
  ? `http://127.0.0.1:8080/v1/projects/${projectId}/databases/(default)/documents`
  : `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

// token de la sesion de firebase-tools
const leerToken = () => {
  const archivo = path.join(
    os.homedir(),
    '.config',
    'configstore',
    'firebase-tools.json',
  );
  const datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  return datos.tokens.access_token;
};

const aCampos = producto => ({
  nombre: { stringValue: producto.nombre },
  marca: { stringValue: producto.marca },
  tipo: { stringValue: producto.tipo },
  precio: { doubleValue: producto.precio },
  descripcion: { stringValue: producto.descripcion },
});

const main = async () => {
  const productos = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'productos.json'), 'utf8'),
  );
  const token = emulador ? 'owner' : leerToken();

  for (const producto of productos) {
    const respuesta = await fetch(`${base}/productos/${producto.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields: aCampos(producto) }),
    });
    if (!respuesta.ok) {
      console.error(`Error con ${producto.id}:`, await respuesta.text());
      process.exit(1);
    }
    console.log(`ok  ${producto.nombre}`);
  }
  console.log(`\n${productos.length} productos cargados en ${projectId}`);
};

main();
