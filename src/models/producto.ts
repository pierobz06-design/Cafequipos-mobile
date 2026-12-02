import { TipoEquipo } from './pedido';

// producto del catalogo que llega por la API REST
export interface Producto {
  id: string;
  nombre: string;
  marca: string;
  tipo: TipoEquipo;
  precio: number;
  descripcion: string;
}
