import { Pedido } from '../models/pedido';

export interface PedidosState {
  pedidos: Pedido[];
  pendientes: number; // pedidos guardados en el celular que faltan subir
  cargando: boolean;
  refrescando: boolean;
  sincronizando: boolean;
  error?: string;
}

export type PedidosAction =
  | { type: 'CARGA_INICIO' }
  | { type: 'CARGA_LISTA'; pedidos: Pedido[]; pendientes: number }
  | { type: 'CARGA_ERROR'; error: string }
  | { type: 'REFRESCO_INICIO' }
  | { type: 'REFRESCO_FIN' }
  | { type: 'SINCRONIZACION_INICIO' }
  | { type: 'SINCRONIZACION_FIN' }
  | { type: 'LIMPIAR' };

export const estadoInicial: PedidosState = {
  pedidos: [],
  pendientes: 0,
  cargando: true,
  refrescando: false,
  sincronizando: false,
};

// estados de la lista; los datos salen de SQLite
export const pedidosReducer = (
  state: PedidosState,
  action: PedidosAction,
): PedidosState => {
  switch (action.type) {
    case 'CARGA_INICIO':
      return { ...state, cargando: true, error: undefined };
    case 'CARGA_LISTA':
      return {
        ...state,
        pedidos: action.pedidos,
        pendientes: action.pendientes,
        cargando: false,
        error: undefined,
      };
    case 'CARGA_ERROR':
      return { ...state, cargando: false, error: action.error };
    case 'REFRESCO_INICIO':
      return { ...state, refrescando: true };
    case 'REFRESCO_FIN':
      return { ...state, refrescando: false };
    case 'SINCRONIZACION_INICIO':
      return { ...state, sincronizando: true };
    case 'SINCRONIZACION_FIN':
      return { ...state, sincronizando: false };
    case 'LIMPIAR':
      return estadoInicial;
    default:
      return state;
  }
};
