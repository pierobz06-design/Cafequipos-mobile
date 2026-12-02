import { CambiosPedido, Pedido } from '../models/pedido';

export interface PedidosState {
  pedidos: Pedido[];
  cargando: boolean;
  refrescando: boolean;
}

export type PedidosAction =
  | { type: 'CARGA_LISTA'; pedidos: Pedido[] }
  | { type: 'REFRESCO_INICIO' }
  | { type: 'REFRESCO_FIN' }
  | { type: 'AGREGAR'; pedido: Pedido }
  | { type: 'ACTUALIZAR'; id: number; cambios: CambiosPedido }
  | { type: 'ELIMINAR'; id: number };

export const estadoInicial: PedidosState = {
  pedidos: [],
  cargando: true,
  refrescando: false,
};

// acciones del crud
export const pedidosReducer = (
  state: PedidosState,
  action: PedidosAction,
): PedidosState => {
  switch (action.type) {
    case 'CARGA_LISTA':
      return { ...state, pedidos: action.pedidos, cargando: false };
    case 'REFRESCO_INICIO':
      return { ...state, refrescando: true };
    case 'REFRESCO_FIN':
      return { ...state, refrescando: false };
    case 'AGREGAR':
      return { ...state, pedidos: [action.pedido, ...state.pedidos] };
    case 'ACTUALIZAR':
      return {
        ...state,
        pedidos: state.pedidos.map(pedido =>
          pedido.id === action.id ? { ...pedido, ...action.cambios } : pedido,
        ),
      };
    case 'ELIMINAR':
      return {
        ...state,
        pedidos: state.pedidos.filter(pedido => pedido.id !== action.id),
      };
    default:
      return state;
  }
};
