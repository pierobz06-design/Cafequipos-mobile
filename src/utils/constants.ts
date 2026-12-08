import {
  EstadoPedido,
  OpcionVisual,
  Prioridad,
  TipoEquipo,
} from '../models/pedido';
import { Cargo } from '../models/usuario';
import { colores } from './theme';

// estados del pedido
export const ESTADOS: OpcionVisual<EstadoPedido>[] = [
  {
    valor: 'PENDIENTE',
    etiqueta: 'Pendiente',
    icono: 'clock-outline',
    color: colores.aviso,
    fondo: colores.avisoFondo,
  },
  {
    valor: 'EN_PREPARACION',
    etiqueta: 'En preparación',
    icono: 'progress-wrench',
    color: colores.info,
    fondo: colores.infoFondo,
  },
  {
    valor: 'ENTREGADO',
    etiqueta: 'Entregado',
    icono: 'check-circle-outline',
    color: colores.exito,
    fondo: colores.exitoFondo,
  },
  {
    valor: 'CANCELADO',
    etiqueta: 'Cancelado',
    icono: 'close-circle-outline',
    color: colores.error,
    fondo: colores.errorFondo,
  },
];

// estados que siguen el avance normal del pedido
export const ESTADOS_FLUJO = ESTADOS.filter(
  estado => estado.valor !== 'CANCELADO',
);

// prioridades
export const PRIORIDADES: OpcionVisual<Prioridad>[] = [
  {
    valor: 'BAJA',
    etiqueta: 'Baja',
    icono: 'chevron-down',
    color: colores.textoSuave,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'MEDIA',
    etiqueta: 'Media',
    icono: 'equal',
    color: colores.secundario,
    fondo: colores.avisoFondo,
  },
  {
    valor: 'ALTA',
    etiqueta: 'Alta',
    icono: 'chevron-double-up',
    color: colores.error,
    fondo: colores.errorFondo,
  },
];

// tipos de equipo
export const TIPOS: OpcionVisual<TipoEquipo>[] = [
  {
    valor: 'CAFETERA',
    etiqueta: 'Máquina de café',
    icono: 'coffee-maker',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'MOLINO',
    etiqueta: 'Molino',
    icono: 'grain',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'LICUADORA',
    etiqueta: 'Licuadora',
    icono: 'blender',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'DISPENSADOR',
    etiqueta: 'Dispensador',
    icono: 'cup-water',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'HORNO',
    etiqueta: 'Horno y cocción',
    icono: 'toaster-oven',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'MEDICION',
    etiqueta: 'Medición',
    icono: 'scale-balance',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
];

// buscar datos visuales de una opcion
export const buscarOpcion = <T>(
  opciones: OpcionVisual<T>[],
  valor: T,
): OpcionVisual<T> =>
  opciones.find(opcion => opcion.valor === valor) ?? opciones[0];

// areas de trabajo
export const CARGOS: OpcionVisual<Cargo>[] = [
  {
    valor: 'VENTAS',
    etiqueta: 'Ventas',
    icono: 'storefront-outline',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'ALMACEN',
    etiqueta: 'Almacén',
    icono: 'warehouse',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
  {
    valor: 'TECNICO',
    etiqueta: 'Soporte técnico',
    icono: 'tools',
    color: colores.primario,
    fondo: colores.superficieSuave,
  },
];
