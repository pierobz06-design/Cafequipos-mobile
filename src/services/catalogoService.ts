import { Producto } from '../models/producto';
import { parsearProductos } from '../utils/catalogo';
import { auth, URL_REST } from './firebase';

// GET a la API REST de Firestore con el token del usuario
export const obtenerProductos = async (): Promise<Producto[]> => {
  const usuario = auth.currentUser;
  if (!usuario) {
    throw new Error('Inicia sesión para ver el catálogo');
  }
  const token = await usuario.getIdToken();

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 15000);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_REST}/productos?pageSize=100`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controlador.signal,
    });
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet.');
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new Error('No tienes permiso para ver el catálogo.');
  }
  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con error (${respuesta.status}).`);
  }

  try {
    return parsearProductos(await respuesta.json());
  } catch {
    throw new Error('La respuesta del catálogo no es válida.');
  }
};
