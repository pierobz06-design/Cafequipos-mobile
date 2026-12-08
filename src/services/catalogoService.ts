import { Producto } from '../models/producto';
import { parsearProductos } from '../utils/catalogo';
import { pedirRest } from './apiRest';

// GET a la API REST de Firestore (coleccion productos)
export const obtenerProductos = async (): Promise<Producto[]> => {
  const respuesta = await pedirRest<unknown>('/productos?pageSize=100');
  try {
    return parsearProductos(respuesta);
  } catch {
    throw new Error('La respuesta del catálogo no es válida.');
  }
};
