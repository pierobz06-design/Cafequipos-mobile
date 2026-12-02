import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DatosLogin, DatosRegistro, Usuario } from '../models/usuario';
import * as authService from '../services/authService';

interface AuthContextValue {
  usuario: Usuario | null;
  iniciando: boolean; // revisando si habia una sesion guardada
  iniciarSesion: (datos: DatosLogin) => Promise<Usuario>;
  registrar: (datos: DatosRegistro) => Promise<Usuario>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [iniciando, setIniciando] = useState(true);
  // mientras se entra o registra desde un formulario, el listener no interviene
  const enFormulario = useRef(false);

  // sesion guardada de Firebase Auth
  useEffect(
    () =>
      authService.escucharSesion(async user => {
        if (enFormulario.current) {
          return;
        }
        if (!user) {
          setUsuario(null);
          setIniciando(false);
          return;
        }
        try {
          const perfil = await authService.cargarPerfil(user);
          if (!perfil) {
            await authService.cerrarSesion();
          }
          setUsuario(perfil);
        } catch {
          setUsuario(null);
        } finally {
          setIniciando(false);
        }
      }),
    [],
  );

  const iniciarSesion = useCallback(async (datos: DatosLogin) => {
    enFormulario.current = true;
    try {
      const user = await authService.iniciarSesion(datos);
      const perfil = await authService.cargarPerfil(user);
      if (!perfil) {
        await authService.cerrarSesion();
        throw new Error('No se pudo cargar tu perfil. Intenta otra vez');
      }
      setUsuario(perfil);
      return perfil;
    } finally {
      enFormulario.current = false;
    }
  }, []);

  const registrar = useCallback(async (datos: DatosRegistro) => {
    enFormulario.current = true;
    try {
      const perfil = await authService.registrarCuenta(datos);
      setUsuario(perfil);
      return perfil;
    } finally {
      enFormulario.current = false;
    }
  }, []);

  const cerrarSesion = useCallback(async () => {
    await authService.cerrarSesion();
    setUsuario(null);
  }, []);

  const value = useMemo(
    () => ({ usuario, iniciando, iniciarSesion, registrar, cerrarSesion }),
    [usuario, iniciando, iniciarSesion, registrar, cerrarSesion],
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
