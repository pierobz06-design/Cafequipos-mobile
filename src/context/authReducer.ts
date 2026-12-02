import { Cuenta, Usuario } from '../models/usuario';
import { datosSesion } from '../services/authService';
import { crearCuentasIniciales } from '../services/datosIniciales';

export interface AuthState {
  cuentas: Cuenta[];
  usuario: Usuario | null;
}

export type AuthAction =
  | { type: 'REGISTRAR'; cuenta: Cuenta }
  | { type: 'INICIAR_SESION'; usuario: Usuario }
  | { type: 'CERRAR_SESION' };

export const estadoInicialAuth: AuthState = {
  cuentas: crearCuentasIniciales(),
  usuario: null,
};

// acciones de la sesion
export const authReducer = (
  state: AuthState,
  action: AuthAction,
): AuthState => {
  switch (action.type) {
    case 'REGISTRAR':
      // al registrarse entra directo
      return {
        cuentas: [...state.cuentas, action.cuenta],
        usuario: datosSesion(action.cuenta),
      };
    case 'INICIAR_SESION':
      return { ...state, usuario: action.usuario };
    case 'CERRAR_SESION':
      return { ...state, usuario: null };
    default:
      return state;
  }
};
