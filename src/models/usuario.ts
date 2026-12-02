// area de trabajo del usuario
export type Cargo = 'VENTAS' | 'ALMACEN' | 'TECNICO';

// datos que se muestran en la app
export interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
  correo: string;
  telefono: string;
  cargo: Cargo;
  fechaRegistro: string;
}

// cuenta guardada con su contraseña
export interface Cuenta extends Usuario {
  clave: string;
}

export interface DatosLogin {
  usuario: string;
  clave: string;
}

// formulario de registro
export interface DatosRegistro {
  nombre: string;
  usuario: string;
  correo: string;
  telefono: string;
  cargo: Cargo;
  clave: string;
  confirmarClave: string;
}

export type ErroresLogin = Partial<Record<keyof DatosLogin, string>>;
export type ErroresRegistro = Partial<Record<keyof DatosRegistro, string>>;
