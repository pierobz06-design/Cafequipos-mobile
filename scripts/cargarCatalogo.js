// Carga los productos de scripts/productos.json en la coleccion "productos"
// y sus fotos (scripts/imagenes) en Firebase Storage, carpeta productos/.
// Uso:
//   node scripts/cargarCatalogo.js <projectId> --emulador   (emulador local, sin fotos)
//   node scripts/cargarCatalogo.js <projectId>              (proyecto real)
// Para el proyecto real primero hay que iniciar sesion con: npx firebase-tools login
// Si el producto ya existe se reemplaza, no se duplica. Los que ya no estan
// en el JSON se borran.

const { Buffer } = require('buffer');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [projectId, opcion] = process.argv.slice(2);
if (!projectId) {
  console.error('Falta el projectId. Ej: node scripts/cargarCatalogo.js cafequipos-mobile');
  process.exit(1);
}
const emulador = opcion === '--emulador';
const bucket = `${projectId}.firebasestorage.app`;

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

const revisar = async (respuesta, que) => {
  if (!respuesta.ok) {
    console.error(`Error con ${que}:`, await respuesta.text());
    process.exit(1);
  }
  return respuesta;
};

// sube la foto a Storage y devuelve la URL de descarga
const subirImagen = async (producto, token) => {
  const archivo = fs.readFileSync(path.join(__dirname, 'imagenes', producto.imagen));
  const nombre = `productos/${producto.imagen}`;
  const tokenDescarga = crypto.randomUUID();
  const limite = 'cafequipos';
  const cuerpo = Buffer.concat([
    Buffer.from(
      `--${limite}\r\nContent-Type: application/json\r\n\r\n` +
        JSON.stringify({
          name: nombre,
          contentType: 'image/jpeg',
          metadata: { firebaseStorageDownloadTokens: tokenDescarga },
        }) +
        `\r\n--${limite}\r\nContent-Type: image/jpeg\r\n\r\n`,
    ),
    archivo,
    Buffer.from(`\r\n--${limite}--`),
  ]);
  await revisar(
    await fetch(
      `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${limite}`,
        },
        body: cuerpo,
      },
    ),
    nombre,
  );
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(
    nombre,
  )}?alt=media&token=${tokenDescarga}`;
};

const aCampos = (producto, imagen) => ({
  nombre: { stringValue: producto.nombre },
  marca: { stringValue: producto.marca },
  tipo: { stringValue: producto.tipo },
  precio: { doubleValue: producto.precio },
  descripcion: { stringValue: producto.descripcion },
  imagen: { stringValue: imagen },
});

const main = async () => {
  const productos = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'productos.json'), 'utf8'),
  );
  const token = emulador ? 'owner' : leerToken();
  const cabeceras = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  for (const producto of productos) {
    const imagen =
      emulador || !producto.imagen ? '' : await subirImagen(producto, token);
    await revisar(
      await fetch(`${base}/productos/${producto.id}`, {
        method: 'PATCH',
        headers: cabeceras,
        body: JSON.stringify({ fields: aCampos(producto, imagen) }),
      }),
      producto.id,
    );
    console.log(`ok  ${producto.nombre}${imagen ? ' (con foto)' : ''}`);
  }

  // borrar los que ya no estan en el JSON
  const actuales = await (
    await revisar(
      await fetch(`${base}/productos?pageSize=300`, { headers: cabeceras }),
      'la lista de productos',
    )
  ).json();
  const ids = new Set(productos.map(p => p.id));
  for (const documento of actuales.documents ?? []) {
    const id = documento.name.split('/').pop();
    if (!ids.has(id)) {
      await revisar(
        await fetch(`${base}/productos/${id}`, {
          method: 'DELETE',
          headers: cabeceras,
        }),
        id,
      );
      console.log(`borrado  ${id}`);
    }
  }
  console.log(`\n${productos.length} productos cargados en ${projectId}`);
};

main();
