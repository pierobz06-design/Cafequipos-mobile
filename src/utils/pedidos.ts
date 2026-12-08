import {
  CambiosPedido,
  EdicionPedido,
  EstadoPedido,
  FiltroEstado,
  FormularioPedido,
  NuevoPedido,
  Pedido,
} from '../models/pedido';

// quitar tildes y mayusculas
const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// id parecido a los de Firestore, se puede generar sin internet
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const generarId = (): string => {
  let id = '';
  for (let i = 0; i < 20; i++) {
    id += LETRAS.charAt(Math.floor(Math.random() * LETRAS.length));
  }
  return id;
};

// pasar el formulario a datos del pedido
export const datosDelFormulario = (form: FormularioPedido): NuevoPedido => ({
  ...form,
  clienteNombre: form.clienteNombre.trim(),
  producto: form.producto.trim(),
  descripcion: form.descripcion.trim(),
  cantidad: Number(form.cantidad),
  precio: Number(form.precio),
});

// armar pedido nuevo
export const construirPedido = (
  datos: NuevoPedido,
  numero: number,
  usuarioId: string,
  id: string = generarId(),
  ahora: string = new Date().toISOString(),
): Pedido => ({
  ...datos,
  id,
  numero,
  estado: 'PENDIENTE',
  fechaRegistro: ahora,
  fechaActualizacion: ahora,
  usuarioId,
  comprobanteUrl: '',
  comprobanteLocal: '',
  sincronizado: false,
});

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
          formatearId(pedido.numero),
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
    CANCELADO: 0,
  };
  pedidos.forEach(pedido => {
    conteo[pedido.estado] += 1;
  });
  return { TODOS: pedidos.length, ...conteo };
};

// comparar lo editado con el pedido
export const obtenerCambios = (
  pedido: Pedido,
  edicion: EdicionPedido,
): CambiosPedido => {
  const cambios: CambiosPedido = {};
  const descripcion = edicion.descripcion.trim();
  const cantidad = Number(edicion.cantidad);
  const precio = Number(edicion.precio);

  if (edicion.estado !== pedido.estado) {
    cambios.estado = edicion.estado;
  }
  if (edicion.prioridad !== pedido.prioridad) {
    cambios.prioridad = edicion.prioridad;
  }
  if (descripcion !== pedido.descripcion) {
    cambios.descripcion = descripcion;
  }
  if (edicion.cantidad.trim() !== '' && cantidad !== pedido.cantidad) {
    cambios.cantidad = cantidad;
  }
  if (edicion.precio.trim() !== '' && precio !== pedido.precio) {
    cambios.precio = precio;
  }
  return cambios;
};

export const calcularTotal = (pedido: Pick<Pedido, 'cantidad' | 'precio'>) =>
  Math.round(pedido.cantidad * pedido.precio * 100) / 100;

// formatos
export const formatearId = (numero: number): string =>
  `#${String(numero).padStart(4, '0')}`;

// US$ 1,350.00 (la tienda vende en dolares)
export const formatearPrecio = (monto: number): string => {
  const [entero, decimales] = monto.toFixed(2).split('.');
  return `US$ ${entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${decimales}`;
};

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
