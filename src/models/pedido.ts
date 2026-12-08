// tipos del negocio
export type EstadoPedido =
  | 'PENDIENTE'
  | 'EN_PREPARACION'
  | 'ENTREGADO'
  | 'CANCELADO';
export type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';
// categorias de la tienda
export type TipoEquipo =
  | 'CAFETERA'
  | 'MOLINO'
  | 'LICUADORA'
  | 'DISPENSADOR'
  | 'HORNO'
  | 'MEDICION';
export type FiltroEstado = EstadoPedido | 'TODOS';

// registro principal
export interface Pedido {
  id: string; // se genera en el celular y es el mismo id del documento en Firestore
  numero: number; // correlativo que se muestra como #0001
  clienteNombre: string;
  telefono: string;
  producto: string;
  tipo: TipoEquipo;
  prioridad: Prioridad;
  descripcion: string;
  cantidad: number;
  precio: number; // precio unitario en dolares, como en la tienda
  estado: EstadoPedido;
  fechaRegistro: string;
  fechaActualizacion: string;
  usuarioId: string;
  comprobanteUrl: string; // foto en Firebase Storage ('' si no tiene)
  comprobanteLocal: string; // foto en el celular que falta subir ('' si no hay)
  sincronizado: boolean;
}

// lo que se llena al registrar
export type NuevoPedido = Pick<
  Pedido,
  | 'clienteNombre'
  | 'telefono'
  | 'producto'
  | 'tipo'
  | 'prioridad'
  | 'descripcion'
  | 'cantidad'
  | 'precio'
>;

// en el formulario cantidad y precio son texto
export type FormularioPedido = Omit<NuevoPedido, 'cantidad' | 'precio'> & {
  cantidad: string;
  precio: string;
};

// datos que se pueden editar
export type CambiosPedido = Partial<
  Pick<Pedido, 'estado' | 'prioridad' | 'descripcion' | 'cantidad' | 'precio'>
>;

export type EdicionPedido = Pick<
  Pedido,
  'estado' | 'prioridad' | 'descripcion'
> & {
  cantidad: string;
  precio: string;
};

export type ErroresPedido = Partial<Record<keyof FormularioPedido, string>>;

// datos para pintar chips y selectores
export interface OpcionVisual<T> {
  valor: T;
  etiqueta: string;
  icono: string;
  color: string;
  fondo: string;
}
