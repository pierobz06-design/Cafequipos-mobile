// area de trabajo del usuario
export type Cargo = 'VENTAS' | 'ALMACEN' | 'TECNICO';

// perfil que se guarda en Firestore (la contraseña la maneja Firebase Auth)
export interface Usuario {
  id: string; // uid de Firebase Auth
  nombre: string;
  usuario: string;
  correo: string;
  telefono: string;
  cargo: Cargo;
  fechaRegistro: string;
}

export interface DatosLogin {
  correo: string;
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
