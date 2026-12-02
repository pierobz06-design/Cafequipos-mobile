import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { CambiosPedido, NuevoPedido, Pedido } from '../models/pedido';
import {
  construirPedido,
  obtenerPedidosIniciales,
  simularRefresco,
} from '../services/pedidosService';
import { pedidosDeUsuario } from '../utils/pedidos';
import { useAuth } from './AuthContext';
import { estadoInicial, pedidosReducer } from './pedidosReducer';

interface PedidosContextValue {
  pedidos: Pedido[];
  cargando: boolean;
  refrescando: boolean;
  agregarPedido: (datos: NuevoPedido) => void;
  actualizarPedido: (id: number, cambios: CambiosPedido) => void;
  eliminarPedido: (id: number) => void;
  refrescar: () => Promise<void>;
}

const PedidosContext = createContext<PedidosContextValue | undefined>(
  undefined,
);

export const PedidosProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(pedidosReducer, estadoInicial);
  const { usuario } = useAuth();

  // cada cuenta ve solo sus pedidos
  const pedidos = useMemo(
    () => pedidosDeUsuario(state.pedidos, usuario?.id),
    [state.pedidos, usuario],
  );

  // cargar datos iniciales
  useEffect(() => {
    let activo = true;
    obtenerPedidosIniciales().then(iniciales => {
      if (activo) {
        dispatch({ type: 'CARGA_LISTA', pedidos: iniciales });
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  const agregarPedido = useCallback(
    (datos: NuevoPedido) => {
      if (!usuario) {
        return;
      }
      dispatch({
        type: 'AGREGAR',
        pedido: construirPedido(datos, state.pedidos, usuario.id),
      });
    },
    [state.pedidos, usuario],
  );

  const actualizarPedido = useCallback((id: number, cambios: CambiosPedido) => {
    dispatch({ type: 'ACTUALIZAR', id, cambios });
  }, []);

  const eliminarPedido = useCallback((id: number) => {
    dispatch({ type: 'ELIMINAR', id });
  }, []);

  const refrescar = useCallback(async () => {
    dispatch({ type: 'REFRESCO_INICIO' });
    await simularRefresco();
    dispatch({ type: 'REFRESCO_FIN' });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      pedidos,
      agregarPedido,
      actualizarPedido,
      eliminarPedido,
      refrescar,
    }),
    [
      state,
      pedidos,
      agregarPedido,
      actualizarPedido,
      eliminarPedido,
      refrescar,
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
