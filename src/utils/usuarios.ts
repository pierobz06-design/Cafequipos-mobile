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
