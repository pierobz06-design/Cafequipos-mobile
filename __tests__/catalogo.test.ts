import { parsearProductos } from '../src/utils/catalogo';

// respuesta con el formato de la API REST de Firestore
const respuesta = {
  documents: [
    {
      name: 'projects/x/databases/(default)/documents/productos/molino-e65s',
      fields: {
        nombre: { stringValue: 'Molino Mahlkönig E65S' },
        marca: { stringValue: 'Mahlkönig' },
        tipo: { stringValue: 'MOLINO' },
        precio: { integerValue: '8900' },
        descripcion: { stringValue: 'Molino on-demand para espresso.' },
      },
    },
    {
      name: 'projects/x/databases/(default)/documents/productos/linea-mini',
      fields: {
        nombre: { stringValue: 'Cafetera espresso La Marzocco Linea Mini' },
        marca: { stringValue: 'La Marzocco' },
        tipo: { stringValue: 'CAFETERA' },
        precio: { doubleValue: 24500.9 },
      },
    },
    {
      // tipo que no maneja la app
      name: 'projects/x/databases/(default)/documents/productos/raro',
      fields: {
        nombre: { stringValue: 'Tostadora' },
        tipo: { stringValue: 'TOSTADORA' },
        precio: { integerValue: '100' },
      },
    },
    {
      // sin precio
      name: 'projects/x/databases/(default)/documents/productos/incompleto',
      fields: {
        nombre: { stringValue: 'Licuadora' },
        tipo: { stringValue: 'LICUADORA' },
      },
    },
  ],
};

describe('catalogo REST', () => {
  it('convierte los documentos y descarta los invalidos', () => {
    const productos = parsearProductos(respuesta);
    expect(productos.map(p => p.id)).toEqual(['linea-mini', 'molino-e65s']);
    expect(productos[0].precio).toBe(24500.9);
    expect(productos[1]).toEqual({
      id: 'molino-e65s',
      nombre: 'Molino Mahlkönig E65S',
      marca: 'Mahlkönig',
      tipo: 'MOLINO',
      precio: 8900,
      descripcion: 'Molino on-demand para espresso.',
    });
  });

  it('coleccion vacia devuelve lista vacia', () => {
    expect(parsearProductos({})).toEqual([]);
  });

  it('falla si la respuesta no tiene el formato esperado', () => {
    expect(() => parsearProductos(null)).toThrow();
    expect(() => parsearProductos({ documents: 'x' })).toThrow();
  });
});
