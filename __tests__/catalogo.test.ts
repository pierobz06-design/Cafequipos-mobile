import { parsearProductos } from '../src/utils/catalogo';

// respuesta con el formato de la API REST de Firestore
const respuesta = {
  documents: [
    {
      name: 'projects/x/databases/(default)/documents/productos/himix-3300',
      fields: {
        nombre: { stringValue: 'Licuadora encapsulada Wooil HIMIX 3300' },
        marca: { stringValue: 'Wooil' },
        tipo: { stringValue: 'LICUADORA' },
        precio: { integerValue: '780' },
        descripcion: { stringValue: 'Licuadora comercial con cubierta.' },
        imagen: { stringValue: 'https://firebasestorage.googleapis.com/x.jpg' },
      },
    },
    {
      name: 'projects/x/databases/(default)/documents/productos/la-vetro-2g',
      fields: {
        nombre: { stringValue: 'Máquina de café espresso Gaggia LA VETRO 2G' },
        marca: { stringValue: 'Gaggia' },
        tipo: { stringValue: 'CAFETERA' },
        precio: { doubleValue: 5028.5 },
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
    expect(productos.map(p => p.id)).toEqual(['himix-3300', 'la-vetro-2g']);
    expect(productos[1].precio).toBe(5028.5);
    expect(productos[1].imagen).toBe('');
    expect(productos[0]).toEqual({
      id: 'himix-3300',
      nombre: 'Licuadora encapsulada Wooil HIMIX 3300',
      marca: 'Wooil',
      tipo: 'LICUADORA',
      precio: 780,
      descripcion: 'Licuadora comercial con cubierta.',
      imagen: 'https://firebasestorage.googleapis.com/x.jpg',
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
