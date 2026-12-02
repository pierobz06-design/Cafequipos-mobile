import {
  Cuenta,
  DatosLogin,
  DatosRegistro,
  ErroresRegistro,
  Usuario,
} from '../models/usuario';
import { limpiarNombre, normalizarUsuario } from '../utils/usuarios';

// buscar cuenta por usuario o correo
export const buscarCuenta = (
  cuentas: Cuenta[],
  datos: DatosLogin,
): Cuenta | undefined => {
  const dato = normalizarUsuario(datos.usuario);
  return cuentas.find(
    cuenta =>
      (cuenta.usuario === dato || cuenta.correo === dato) &&
      cuenta.clave === datos.clave,
  );
};

// revisar que el usuario y el correo no esten en uso
export const buscarDuplicados = (
  cuentas: Cuenta[],
  datos: DatosRegistro,
): ErroresRegistro => {
  const errores: ErroresRegistro = {};
  const usuario = normalizarUsuario(datos.usuario);
  const correo = normalizarUsuario(datos.correo);

  if (cuentas.some(cuenta => cuenta.usuario === usuario)) {
    errores.usuario = 'Este usuario ya está en uso';
  }
  if (cuentas.some(cuenta => cuenta.correo === correo)) {
    errores.correo = 'Ya existe una cuenta con este correo';
  }
  return errores;
};

// armar cuenta nueva
export const construirCuenta = (
  datos: DatosRegistro,
  cuentas: Cuenta[],
): Cuenta => ({
  id: Math.max(0, ...cuentas.map(cuenta => cuenta.id)) + 1,
  nombre: limpiarNombre(datos.nombre),
  usuario: normalizarUsuario(datos.usuario),
  correo: normalizarUsuario(datos.correo),
  telefono: datos.telefono,
  cargo: datos.cargo,
  clave: datos.clave,
  fechaRegistro: new Date().toISOString(),
});

// datos de la sesion sin la contraseña
export const datosSesion = (cuenta: Cuenta): Usuario => ({
  id: cuenta.id,
  nombre: cuenta.nombre,
  usuario: cuenta.usuario,
  correo: cuenta.correo,
  telefono: cuenta.telefono,
  cargo: cuenta.cargo,
  fechaRegistro: cuenta.fechaRegistro,
});
