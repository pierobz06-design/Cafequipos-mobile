// tipos del negocio
export type EstadoPedido = 'PENDIENTE' | 'EN_PREPARACION' | 'ENTREGADO';
export type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';
export type TipoEquipo = 'CAFETERA' | 'MOLINO' | 'LICUADORA' | 'HORNO';
export type FiltroEstado = EstadoPedido | 'TODOS';

// registro principal
export interface Pedido {
  id: number;
  clienteNombre: string;
  telefono: string;
  producto: string;
  tipo: TipoEquipo;
  prioridad: Prioridad;
  descripcion: string;
  estado: EstadoPedido;
  fechaRegistro: string;
  usuarioId: number;
}

// datos del formulario de registro
export type NuevoPedido = Omit<
  Pedido,
  'id' | 'estado' | 'fechaRegistro' | 'usuarioId'
>;

// datos que se pueden editar
export type CambiosPedido = Partial<
  Pick<Pedido, 'estado' | 'prioridad' | 'descripcion'>
>;

export type ErroresPedido = Partial<Record<keyof NuevoPedido, string>>;

// datos para pintar chips y selectores
export interface OpcionVisual<T> {
  valor: T;
  etiqueta: string;
  icono: string;
  color: string;
  fondo: string;
}
