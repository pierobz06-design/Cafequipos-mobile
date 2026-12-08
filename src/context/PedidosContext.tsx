import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import * as repositorio from '../database/pedidosRepository';
import { useConexion } from '../hooks/useConexion';
import { CambiosPedido, NuevoPedido, Pedido } from '../models/pedido';
import {
  ResultadoSincronizacion,
  sincronizarPedidos,
} from '../services/sincronizacion';
import { construirPedido } from '../utils/pedidos';
import { useAuth } from './AuthContext';
import { estadoInicial, PedidosState, pedidosReducer } from './pedidosReducer';

interface PedidosContextValue extends PedidosState {
  conectado: boolean;
  agregarPedido: (datos: NuevoPedido) => Promise<Pedido>;
  actualizarPedido: (id: string, cambios: CambiosPedido) => Promise<void>;
  eliminarPedido: (id: string) => Promise<void>;
  adjuntarComprobante: (id: string, rutaLocal: string) => Promise<void>;
  refrescar: () => Promise<ResultadoSincronizacion | null>;
  recargar: () => Promise<void>;
}

const PedidosContext = createContext<PedidosContextValue | undefined>(
  undefined,
);

export const PedidosProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(pedidosReducer, estadoInicial);
  const { usuario } = useAuth();
  const conectado = useConexion();
  const usuarioId = usuario?.id;

  // para leer el valor actual dentro de los callbacks
  const conectadoRef = useRef(conectado);
  conectadoRef.current = conectado;

  // leer lo guardado en SQLite
  const recargar = useCallback(async () => {
    if (!usuarioId) {
      return;
    }
    try {
      const [pedidos, pendientes] = await Promise.all([
        repositorio.listarPedidos(usuarioId),
        repositorio.contarPendientes(usuarioId),
      ]);
      dispatch({ type: 'CARGA_LISTA', pedidos, pendientes });
    } catch {
      dispatch({
        type: 'CARGA_ERROR',
        error: 'No se pudieron leer los pedidos guardados en el celular',
      });
    }
  }, [usuarioId]);

  // subir pendientes y traer cambios de Firebase, solo si hay internet
  const sincronizar = useCallback(async () => {
    if (!usuarioId || !conectadoRef.current) {
      return null;
    }
    dispatch({ type: 'SINCRONIZACION_INICIO' });
    try {
      return await sincronizarPedidos(usuarioId);
    } catch {
      return null;
    } finally {
      await recargar();
      dispatch({ type: 'SINCRONIZACION_FIN' });
    }
  }, [usuarioId, recargar]);

  // al entrar: primero lo local (funciona sin internet), luego la nube
  useEffect(() => {
    if (!usuarioId) {
      dispatch({ type: 'LIMPIAR' });
      return;
    }
    dispatch({ type: 'CARGA_INICIO' });
    recargar().then(sincronizar);
  }, [usuarioId, recargar, sincronizar]);

  // cuando vuelve el internet se sincroniza solo
  const estabaConectado = useRef(conectado);
  useEffect(() => {
    if (conectado && !estabaConectado.current) {
      sincronizar();
    }
    estabaConectado.current = conectado;
  }, [conectado, sincronizar]);

  const agregarPedido = useCallback(
    async (datos: NuevoPedido) => {
      if (!usuarioId) {
        throw new Error('No hay sesión');
      }
      const numero = await repositorio.siguienteNumero(usuarioId);
      const pedido = construirPedido(datos, numero, usuarioId);
      await repositorio.insertarPedido(pedido);
      await recargar();
      sincronizar();
      return pedido;
    },
    [usuarioId, recargar, sincronizar],
  );

  const actualizarPedido = useCallback(
    async (id: string, cambios: CambiosPedido) => {
      await repositorio.actualizarPedido(id, cambios);
      await recargar();
      sincronizar();
    },
    [recargar, sincronizar],
  );

  const eliminarPedido = useCallback(
    async (id: string) => {
      await repositorio.eliminarPedido(id);
      await recargar();
      sincronizar();
    },
    [recargar, sincronizar],
  );

  const adjuntarComprobante = useCallback(
    async (id: string, rutaLocal: string) => {
      await repositorio.adjuntarComprobante(id, rutaLocal);
      await recargar();
      sincronizar();
    },
    [recargar, sincronizar],
  );

  const refrescar = useCallback(async () => {
    dispatch({ type: 'REFRESCO_INICIO' });
    try {
      if (conectadoRef.current) {
        return await sincronizar();
      }
      await recargar();
      return null;
    } finally {
      dispatch({ type: 'REFRESCO_FIN' });
    }
  }, [sincronizar, recargar]);

  const value = useMemo(
    () => ({
      ...state,
      conectado,
      agregarPedido,
      actualizarPedido,
      eliminarPedido,
      adjuntarComprobante,
      refrescar,
      recargar,
    }),
    [
      state,
      conectado,
      agregarPedido,
      actualizarPedido,
      eliminarPedido,
      adjuntarComprobante,
      refrescar,
      recargar,
    ],
  );

  return (
    <PedidosContext.Provider value={value}>{children}</PedidosContext.Provider>
  );
};

export const usePedidos = (): PedidosContextValue => {
  const contexto = useContext(PedidosContext);
  if (!contexto) {
    throw new Error('usePedidos debe usarse dentro de PedidosProvider');
  }
  return contexto;
};
