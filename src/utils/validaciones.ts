import { ErroresPedido, FormularioPedido } from '../models/pedido';
import {
  DatosLogin,
  DatosRegistro,
  ErroresLogin,
  ErroresRegistro,
} from '../models/usuario';
import { limpiarNombre, normalizarUsuario } from './usuarios';

export const DESCRIPCION_MAX = 200;
const DESCRIPCION_MIN = 10;
export const CLAVE_MIN = 8;

const TELEFONO = /^9\d{8}$/;
const NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]+$/;
const USUARIO = /^[a-z0-9._]{4,20}$/;
const CORREO = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/;
const MENSAJE_TELEFONO = 'Debe tener 9 dígitos y empezar con 9';
const CANTIDAD_MAX = 99;
const PRECIO_MAX = 100000;

// dejar solo numeros
export const soloDigitos = (texto: string): string => texto.replace(/\D/g, '');

// numeros con punto decimal, como maximo 2 decimales
export const soloMonto = (texto: string): string => {
  const limpio = texto.replace(',', '.').replace(/[^\d.]/g, '');
  const [entero, ...resto] = limpio.split('.');
  return resto.length ? `${entero}.${resto.join('').slice(0, 2)}` : entero;
};

export const validarCantidad = (cantidad: string): string | undefined => {
  const valor = Number(cantidad);
  if (!cantidad.trim() || !Number.isInteger(valor) || valor < 1) {
    return 'Ingresa una cantidad mayor a 0';
  }
  if (valor > CANTIDAD_MAX) {
    return `Máximo ${CANTIDAD_MAX} unidades por pedido`;
  }
  return undefined;
};

export const validarPrecio = (precio: string): string | undefined => {
  const valor = Number(precio);
  if (!precio.trim() || Number.isNaN(valor) || valor <= 0) {
    return 'Ingresa el precio unitario';
  }
  if (valor > PRECIO_MAX) {
    return 'El precio parece demasiado alto';
  }
  return undefined;
};

// validar descripcion
export const validarDescripcion = (descripcion: string): string | undefined => {
  const limpia = descripcion.trim();
  if (!limpia) {
    return 'Ingresa una descripción';
  }
  if (limpia.length < DESCRIPCION_MIN) {
    return `Escribe al menos ${DESCRIPCION_MIN} caracteres`;
  }
  if (limpia.length > DESCRIPCION_MAX) {
    return `Máximo ${DESCRIPCION_MAX} caracteres`;
  }
  return undefined;
};

// validar campos del pedido
export const validarPedido = (datos: FormularioPedido): ErroresPedido => {
  const errores: ErroresPedido = {};

  if (datos.clienteNombre.trim().length < 3) {
    errores.clienteNombre = 'Ingresa el nombre del cliente (mínimo 3 letras)';
  }
  if (!TELEFONO.test(datos.telefono)) {
    errores.telefono = MENSAJE_TELEFONO;
  }
  if (datos.producto.trim().length < 3) {
    errores.producto = 'Ingresa o elige un producto';
  }

  const errorCantidad = validarCantidad(datos.cantidad);
  if (errorCantidad) {
    errores.cantidad = errorCantidad;
  }
  const errorPrecio = validarPrecio(datos.precio);
  if (errorPrecio) {
    errores.precio = errorPrecio;
  }

  const errorDescripcion = validarDescripcion(datos.descripcion);
  if (errorDescripcion) {
    errores.descripcion = errorDescripcion;
  }

  return errores;
};

// validar inicio de sesion
export const validarLogin = (datos: DatosLogin): ErroresLogin => {
  const errores: ErroresLogin = {};
  if (!CORREO.test(normalizarUsuario(datos.correo))) {
    errores.correo = 'Ingresa un correo válido';
  }
  if (!datos.clave) {
    errores.clave = 'Ingresa tu contraseña';
  }
  return errores;
};

// validar contraseña nueva
const validarClave = (clave: string): string | undefined => {
  if (clave.length < CLAVE_MIN) {
    return `Mínimo ${CLAVE_MIN} caracteres`;
  }
  if (!/[A-Za-z]/.test(clave) || !/\d/.test(clave)) {
    return 'Debe tener al menos una letra y un número';
  }
  return undefined;
};

// validar registro de cuenta
export const validarRegistro = (datos: DatosRegistro): ErroresRegistro => {
  const errores: ErroresRegistro = {};
  const nombre = limpiarNombre(datos.nombre);

  if (!NOMBRE.test(nombre) || nombre.split(' ').length < 2) {
    errores.nombre = 'Ingresa tu nombre y apellido';
  }
  if (!USUARIO.test(normalizarUsuario(datos.usuario))) {
    errores.usuario =
      'De 4 a 20 caracteres: letras, números, punto o guion bajo';
  }
  if (!CORREO.test(normalizarUsuario(datos.correo))) {
    errores.correo = 'Ingresa un correo válido';
  }
  if (!TELEFONO.test(datos.telefono)) {
    errores.telefono = MENSAJE_TELEFONO;
  }

  const errorClave = validarClave(datos.clave);
  if (errorClave) {
    errores.clave = errorClave;
  }
  if (!datos.confirmarClave) {
    errores.confirmarClave = 'Repite tu contraseña';
  } else if (datos.confirmarClave !== datos.clave) {
    errores.confirmarClave = 'Las contraseñas no coinciden';
  }

  return errores;
};

export const tieneErrores = (errores: object): boolean =>
  Object.keys(errores).length > 0;
