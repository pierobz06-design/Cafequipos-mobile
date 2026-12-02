# Cafequipos Mobile

App en React Native + TypeScript para registrar pedidos de Cafequipos y seguir su estado. Corre en Android y iOS.

No usa backend: los datos están en memoria (`useReducer` + Context). Si cierras la app se pierde lo que agregaste y vuelven los 4 pedidos iniciales.

## Core de negocio

Cafequipos vende cafeteras, molinos, licuadoras y hornos a cafeterías. Los pedidos llegaban por WhatsApp y llamadas, y se perdía información o no se sabía en qué estado iba cada uno.

Campos del pedido: `id`, `clienteNombre`, `telefono`, `producto`, `tipo`, `prioridad`, `descripcion`, `estado`, `fechaRegistro`, `usuarioId`.

Estados: `PENDIENTE` → `EN_PREPARACION` → `ENTREGADO`

Cada usuario ve solo los pedidos que registró.

## Requisitos

- Node.js 22.11 o superior
- JDK 17 o superior (usamos el 21)
- Android Studio con el SDK, `ANDROID_HOME` configurado y un emulador o celular con depuración USB
- Para iOS: Mac con Xcode y CocoaPods

## Instalación

```bash
npm install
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

La primera compilación de Android demora porque Gradle descarga sus dependencias.

Pruebas y lint:

```bash
npm test
npm run lint
```

## Cuenta de prueba

- Usuario: `pbaldeon` (o `pbaldeon@cafequipos.pe`)
- Contraseña: `Cafe2026`

También se puede crear una cuenta nueva desde la app.

## Flujo para probar

1. Iniciar sesión con la cuenta de prueba.
2. Crear: "Nuevo pedido" → "Registrar pedido". Si está vacío muestra las validaciones.
3. Listar: buscar por cliente, producto o teléfono y filtrar por estado. Deslizar hacia abajo refresca.
4. Detalle: tocar un pedido.
5. Editar: cambiar estado, prioridad o descripción → "Guardar cambios".
6. Eliminar: "Eliminar pedido" y confirmar.
7. Perfil: tocar las iniciales arriba a la derecha. Ahí está "Cerrar sesión".

## Estructura

```
src/
├── components/   componentes reutilizables
├── context/      reducers y Context (pedidos, sesión, toast)
├── models/       tipos
├── navigation/   rutas
├── screens/      pantallas
├── services/     datos iniciales y lógica de pedidos y cuentas
└── utils/        validaciones, constantes, filtros y tema
__tests__/        pruebas
```

## Integrantes

- Baldeón Zelada, Piero
