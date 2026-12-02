import { NuevoPedido, Pedido } from '../models/pedido';
import { crearDatosIniciales } from './datosIniciales';

export const esperar = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

// simular carga inicial
export const obtenerPedidosIniciales = async (): Promise<Pedido[]> => {
  await esperar(800);
  return crearDatosIniciales();
};

// simular refresh
export const simularRefresco = (): Promise<void> => esperar(800);

// armar pedido nuevo, el id sigue la numeracion de todos los pedidos
export const construirPedido = (
  datos: NuevoPedido,
  pedidos: Pedido[],
  usuarioId: number,
): Pedido => ({
  ...datos,
  id: Math.max(0, ...pedidos.map(pedido => pedido.id)) + 1,
  clienteNombre: datos.clienteNombre.trim(),
  producto: datos.producto.trim(),
  descripcion: datos.descripcion.trim(),
  estado: 'PENDIENTE',
  fechaRegistro: new Date().toISOString(),
  usuarioId,
});
