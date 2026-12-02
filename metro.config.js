const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// En Windows la ruta puede llegar como c:\ o C:\ segun la terminal y Metro
// no encuentra los archivos ("Failed to get the SHA-1"). Se deja todo con C:\
const unidadMayuscula = ruta =>
  ruta.replace(/^[a-z]:/, unidad => unidad.toUpperCase());

const raiz = unidadMayuscula(__dirname);
const base = getDefaultConfig(raiz);

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  projectRoot: raiz,
  watchFolders: [raiz],
  serializer: {
    getPolyfills: opciones =>
      base.serializer.getPolyfills(opciones).map(unidadMayuscula),
  },
};

module.exports = mergeConfig(base, config);
