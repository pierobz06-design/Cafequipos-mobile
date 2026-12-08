import {
  aCamposRest,
  desdeCamposRest,
  idDeDocumento,
} from '../src/utils/firestoreRest';

describe('formato REST de Firestore', () => {
  it('convierte los datos del pedido a fields', () => {
    expect(
      aCamposRest({
        clienteNombre: 'Café Tostado Miraflores',
        cantidad: 2,
        precio: 1890.5,
        numero: 7,
      }),
    ).toEqual({
      clienteNombre: { stringValue: 'Café Tostado Miraflores' },
      cantidad: { integerValue: '2' },
      precio: { doubleValue: 1890.5 },
      numero: { integerValue: '7' },
    });
  });

  it('ida y vuelta deja los mismos datos', () => {
    const datos = {
      producto: 'Licuadora encapsulada Wooil HIMIX 3300',
      cantidad: 1,
      precio: 8900,
      estado: 'PENDIENTE',
    };
    expect(desdeCamposRest(aCamposRest(datos))).toEqual(datos);
  });

  it('saca el id del name del documento', () => {
    expect(
      idDeDocumento('projects/x/databases/(default)/documents/pedidos/abc123'),
    ).toBe('abc123');
  });
});
