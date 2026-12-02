// usuario y correo se guardan en minusculas
export const normalizarUsuario = (texto: string): string =>
  texto.trim().toLowerCase();

// quitar espacios de mas en el nombre
export const limpiarNombre = (nombre: string): string =>
  nombre.trim().replace(/\s+/g, ' ');

export const primerNombre = (nombre: string): string =>
  limpiarNombre(nombre).split(' ')[0];

// iniciales para el avatar
export const obtenerIniciales = (nombre: string): string =>
  limpiarNombre(nombre)
    .split(' ')
    .slice(0, 2)
    .map(parte => parte.charAt(0).toUpperCase())
    .join('');

// mensajes entendibles para los codigos de Firebase
export const mensajeErrorAuth = (codigo?: string): string => {
  switch (codigo) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Correo o contraseña incorrectos';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos e intenta otra vez';
    case 'auth/network-request-failed':
    case 'tiempo-agotado':
      return 'No hay conexión. Revisa tu internet e intenta otra vez';
    case 'auth/user-disabled':
      return 'Esta cuenta está deshabilitada';
    default:
      return 'No se pudo completar. Intenta otra vez';
  }
};
