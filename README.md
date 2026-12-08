# Cafequipos Mobile

App en React Native + TypeScript para registrar los pedidos de Cafequipos y seguir su estado. Funciona sin internet y sincroniza con Firebase cuando vuelve la conexión.

## Core de negocio

Cafequipos (Lima y Cusco) vende máquinas de café, molinos, licuadoras comerciales, dispensadores de bebidas y hielo, hornos e instrumentos de medición a cafeterías, juguerías y negocios HORECA. Los precios de la tienda están en dólares. Los pedidos llegaban por WhatsApp y hojas de cálculo, se perdía información y no se sabía en qué estado iba cada uno. Con la app cada vendedor registra sus pedidos desde el celular, aunque esté sin señal en la visita.

Pedido: `id`, `numero`, `clienteNombre`, `telefono`, `producto`, `tipo`, `cantidad`, `precio`, `prioridad`, `descripcion`, `estado`, `fechaRegistro`, `usuarioId`, `comprobanteUrl`.

Estados: `PENDIENTE` → `EN_PREPARACION` → `ENTREGADO`, o `CANCELADO`.

## Cómo está armada

- **Firebase Authentication**: registro, login y cierre de sesión. La sesión queda guardada.
- **SQLite** (`op-sqlite`): la app lee y guarda los pedidos aquí, por eso funciona offline.
- **Firestore**: copia en la nube de los pedidos y perfiles. Cada vendedor solo ve los suyos (`firestore.rules`).
- **API REST**: todo va por la API REST de Firestore con el token del usuario. Catálogo: `GET /productos`. Pedidos: `PATCH /pedidos/{id}` para subir, `DELETE /pedidos/{id}` para borrar y `POST :runQuery` para bajar los del vendedor.
- **Firebase Storage**: fotos del catálogo en `productos/` y foto del producto entregado o del comprobante de cada pedido en `comprobantes/{uid}/{idPedido}.jpg` (`storage.rules`).
- **Sincronización**: al volver el internet se suben los pedidos pendientes y se bajan los cambios. El id del pedido se genera en el celular y es el mismo id del documento en Firestore; el `PATCH` crea o reemplaza ese documento, así no se duplica.

## Requisitos

- Node.js 22.11 o superior
- JDK 17 o superior (probado con el 21)
- Android Studio con el SDK, `ANDROID_HOME` configurado y un emulador o celular con depuración USB
- Para iOS: Mac con Xcode y CocoaPods

## Instalación

```bash
npm install
```

Credenciales de Firebase: el `.env` no está en el repo. Viene en el zip de la entrega; basta con copiarlo a la raíz del proyecto y la app ya apunta a nuestro Firebase, no hay que crear nada más.

Para usar otro proyecto de Firebase, copiar `.env.example` a `.env` y llenar los datos de la app web (Consola de Firebase → Configuración del proyecto → Tus apps).

```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
FIREBASE_EMULADOR_HOST=
```

`FIREBASE_EMULADOR_HOST` va vacío. Solo se llena con `10.0.2.2` para probar contra el emulador local de Firebase (`npx firebase-tools emulators:start --project demo-cafequipos`) sin tocar la base real.

En el proyecto de Firebase hay que activar Authentication con Correo/contraseña, crear Firestore y crear Storage (pide el plan Blaze; usar una región de EE. UU. para quedar en la capa gratis). Las reglas y el catálogo inicial se suben con:

```bash
npx firebase-tools deploy --only firestore:rules,storage --project <id-del-proyecto>
node scripts/cargarCatalogo.js <id-del-proyecto>
```

Solo para iOS:

```bash
cd ios
bundle install
bundle exec pod install
cd ..
```

## Ejecución

```bash
npx react-native start
```

En otra terminal:

```bash
npx react-native run-android
# o
npx react-native run-ios
```

Si cambias el `.env`, reinicia Metro con `npx react-native start --reset-cache`.

Pruebas y lint:

```bash
npm test
npm run lint
```

## Generar el APK

El APK se firma con la llave de `android/keystore.properties` (no está en el repo). Si ese archivo no existe se firma con la llave de debug.

```bash
cd android
./gradlew assembleRelease
```

Queda en `android/app/build/outputs/apk/release/app-release.apk`.

El APK ya generado (`Cafequipos-Mobile-1.0.apk`) va en el zip de la entrega, listo para instalarlo en el celular o arrastrarlo al emulador (hay que permitir apps de origen desconocido).

Para crear una llave propia:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore android/app/cafequipos-release.keystore -alias cafequipos -keyalg RSA -keysize 2048 -validity 10000
```

y `android/keystore.properties`:

```
storeFile=cafequipos-release.keystore
storePassword=...
keyAlias=cafequipos
keyPassword=...
```

## Cuenta de prueba

- Correo: `pbaldeon@cafequipos.pe`
- Contraseña: `Cafe2026`

También se puede crear una cuenta nueva desde la app.

## Cómo probar

CRUD con SQLite:

1. Entrar con la cuenta de prueba.
2. "Nuevo pedido": elegir un producto del catálogo (llena el precio) → "Registrar pedido". Vacío muestra las validaciones.
3. Tocar un pedido para ver el detalle. Cambiar estado, cantidad, precio o descripción → "Guardar cambios".
4. "Eliminar pedido" y confirmar.
5. Cerrar la app por completo y volver a abrirla: la sesión y los pedidos siguen ahí.

Sin internet y sincronización:

1. Activar modo avión. Aparece el aviso "Sin internet".
2. Crear o editar pedidos. Quedan con la nube naranja (pendiente).
3. Quitar el modo avión. Se suben solos y la nube pasa a verde. En Firestore aparece un documento por pedido.

Foto del pedido (Storage):

1. Entrar al detalle de un pedido → "Cámara" o "Galería".
2. Sin internet la foto queda en el celular con la nube naranja. Al sincronizar se sube a Storage y el pedido en Firestore guarda `comprobanteUrl`.
3. En la consola de Firebase → Storage aparece en `comprobantes/<uid>/`.

REST: el ícono de tienda arriba a la derecha abre el catálogo. Sin internet muestra el error con el botón "Reintentar".

## Estructura

```
src/
├── components/   componentes reutilizables
├── context/      estado de sesión, pedidos y mensajes
├── database/     SQLite: tablas, migraciones y repositorios
├── hooks/        conexión a internet y catálogo
├── models/       tipos
├── navigation/   rutas
├── screens/      pantallas
├── services/     Firebase, API REST y sincronización
├── types/        tipos de las variables de entorno
└── utils/        validaciones, constantes, formatos y tema
scripts/          carga del catálogo (Firestore) y sus fotos (Storage)
firestore.rules   reglas de Firestore
storage.rules     reglas de Storage
__tests__/        pruebas
```

## Integrantes

- Baldeón Zelada, Piero
- Calle Lopez, Italo
