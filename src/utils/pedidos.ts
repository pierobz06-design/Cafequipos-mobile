import {
  CambiosPedido,
  EstadoPedido,
  FiltroEstado,
  Pedido,
} from '../models/pedido';

// quitar tildes y mayusculas
const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// pedidos de la cuenta con sesion
export const pedidosDeUsuario = (
  pedidos: Pedido[],
  usuarioId: number | undefined,
): Pedido[] => pedidos.filter(pedido => pedido.usuarioId === usuarioId);

// filtrar por estado y texto
export const filtrarPedidos = (
  pedidos: Pedido[],
  estado: FiltroEstado,
  busqueda: string,
): Pedido[] => {
  const texto = normalizar(busqueda);

  return pedidos
    .filter(pedido => estado === 'TODOS' || pedido.estado === estado)
    .filter(pedido =>
      normalizar(
        [
          formatearId(pedido.id),
          pedido.clienteNombre,
          pedido.telefono,
          pedido.producto,
          pedido.descripcion,
        ].join(' '),
      ).includes(texto),
    )
    .sort((a, b) => b.fechaRegistro.localeCompare(a.fechaRegistro));
};

// contar pedidos por estado
export const contarPorEstado = (
  pedidos: Pedido[],
): Record<FiltroEstado, number> => {
  const conteo: Record<EstadoPedido, number> = {
    PENDIENTE: 0,
    EN_PREPARACION: 0,
    ENTREGADO: 0,
  };
  pedidos.forEach(pedido => {
    conteo[pedido.estado] += 1;
  });
  return { TODOS: pedidos.length, ...conteo };
};

// comparar lo editado con el pedido
export const obtenerCambios = (
  pedido: Pedido,
  edicion: Required<CambiosPedido>,
): CambiosPedido => {
  const cambios: CambiosPedido = {};
  const descripcion = edicion.descripcion.trim();

  if (edicion.estado !== pedido.estado) {
    cambios.estado = edicion.estado;
  }
  if (edicion.prioridad !== pedido.prioridad) {
    cambios.prioridad = edicion.prioridad;
  }
  if (descripcion !== pedido.descripcion) {
    cambios.descripcion = descripcion;
  }
  return cambios;
};

// formatos
export const formatearId = (id: number): string =>
  `#${String(id).padStart(4, '0')}`;

const dos = (valor: number) => String(valor).padStart(2, '0');

export const formatearDia = (fechaIso: string): string => {
  const fecha = new Date(fechaIso);
  return `${dos(fecha.getDate())}/${dos(
    fecha.getMonth() + 1,
  )}/${fecha.getFullYear()}`;
};

export const formatearFecha = (fechaIso: string): string => {
  const fecha = new Date(fechaIso);
  return `${formatearDia(fechaIso)} ${dos(fecha.getHours())}:${dos(
    fecha.getMinutes(),
  )}`;
};
