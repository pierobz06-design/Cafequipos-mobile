import { TipoEquipo } from '../models/pedido';
import { Producto } from '../models/producto';

const TIPOS_VALIDOS: TipoEquipo[] = ['CAFETERA', 'MOLINO', 'LICUADORA', 'HORNO'];

// asi llegan los valores en la API REST de Firestore
type ValorRest = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
};

interface DocumentoRest {
  name?: string;
  fields?: Record<string, ValorRest>;
}

const texto = (valor?: ValorRest): string => valor?.stringValue?.trim() ?? '';

const numero = (valor?: ValorRest): number =>
  Number(valor?.doubleValue ?? valor?.integerValue ?? NaN);

// convierte la respuesta y descarta productos incompletos
export const parsearProductos = (respuesta: unknown): Producto[] => {
  if (!respuesta || typeof respuesta !== 'object') {
    throw new Error('respuesta-invalida');
  }
  const documentos = (respuesta as { documents?: DocumentoRest[] }).documents;
  if (documentos === undefined) {
    return []; // la coleccion esta vacia
  }
  if (!Array.isArray(documentos)) {
    throw new Error('respuesta-invalida');
  }

  return documentos
    .map(documento => {
      const campos = documento.fields ?? {};
      return {
        id: documento.name?.split('/').pop() ?? '',
        nombre: texto(campos.nombre),
        marca: texto(campos.marca),
        tipo: texto(campos.tipo) as TipoEquipo,
        precio: numero(campos.precio),
        descripcion: texto(campos.descripcion),
      };
    })
    .filter(
      producto =>
        producto.id !== '' &&
        producto.nombre !== '' &&
        TIPOS_VALIDOS.includes(producto.tipo) &&
        Number.isFinite(producto.precio) &&
        producto.precio > 0,
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
};
