import { auth, URL_REST } from './firebase';

// pedido a la API REST de Firestore con el token del usuario.
// ruta va despues de /documents, por ejemplo "/pedidos/abc" o ":runQuery"
export const pedirRest = async <T>(
  ruta: string,
  metodo: 'GET' | 'PATCH' | 'DELETE' | 'POST' = 'GET',
  cuerpo?: unknown,
): Promise<T> => {
  const usuario = auth.currentUser;
  if (!usuario) {
    throw new Error('Inicia sesión otra vez.');
  }
  const token = await usuario.getIdToken();

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 15000);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_REST}${ruta}`, {
      method: metodo,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
    });
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet.');
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new Error('No tienes permiso para esta operación.');
  }
  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con error (${respuesta.status}).`);
  }

  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new Error('La respuesta del servidor no es válida.');
  }
};
