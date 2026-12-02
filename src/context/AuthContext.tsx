import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import {
  DatosLogin,
  DatosRegistro,
  ErroresRegistro,
  Usuario,
} from '../models/usuario';
import {
  buscarCuenta,
  buscarDuplicados,
  construirCuenta,
  datosSesion,
} from '../services/authService';
import { esperar } from '../services/pedidosService';
import { tieneErrores } from '../utils/validaciones';
import { authReducer, estadoInicialAuth } from './authReducer';

interface AuthContextValue {
  usuario: Usuario | null;
  iniciarSesion: (datos: DatosLogin) => Promise<Usuario | null>;
  registrar: (datos: DatosRegistro) => Promise<ErroresRegistro>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, estadoInicialAuth);

  // devuelve null si los datos no coinciden
  const iniciarSesion = useCallback(
    async (datos: DatosLogin) => {
      await esperar(800);
      const cuenta = buscarCuenta(state.cuentas, datos);
      if (!cuenta) {
        return null;
      }
      const usuario = datosSesion(cuenta);
      dispatch({ type: 'INICIAR_SESION', usuario });
      return usuario;
    },
    [state.cuentas],
  );

  // devuelve los errores si el usuario o correo ya existen
  const registrar = useCallback(
    async (datos: DatosRegistro) => {
      await esperar(800);
      const errores = buscarDuplicados(state.cuentas, datos);
      if (!tieneErrores(errores)) {
        dispatch({
          type: 'REGISTRAR',
          cuenta: construirCuenta(datos, state.cuentas),
        });
      }
      return errores;
    },
    [state.cuentas],
  );

  const cerrarSesion = useCallback(() => {
    dispatch({ type: 'CERRAR_SESION' });
  }, []);

  const value = useMemo(
    () => ({ usuario: state.usuario, iniciarSesion, registrar, cerrarSesion }),
    [state.usuario, iniciarSesion, registrar, cerrarSesion],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return contexto;
};
