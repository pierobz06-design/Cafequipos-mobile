import { estadoInicial, pedidosReducer } from '../src/context/pedidosReducer';
import { NuevoPedido, Pedido } from '../src/models/pedido';
import { construirPedido } from '../src/services/pedidosService';
import { TIPOS } from '../src/utils/constants';
import {
  contarPorEstado,
  filtrarPedidos,
  formatearId,
  obtenerCambios,
  pedidosDeUsuario,
} from '../src/utils/pedidos';
import { tieneErrores, validarPedido } from '../src/utils/validaciones';

const datos: NuevoPedido = {
  clienteNombre: 'Café Ayni',
  telefono: '981064753',
  producto: 'Molino Mahlkönig E65S',
  tipo: 'MOLINO',
  prioridad: 'MEDIA',
  descripcion: 'Entregar antes del mediodía',
};

const pedido = (id: number, cambios: Partial<Pedido> = {}): Pedido => ({
  ...datos,
  id,
  estado: 'PENDIENTE',
  fechaRegistro: new Date(2026, 0, id).toISOString(),
  usuarioId: 1,
  ...cambios,
});

describe('reducer', () => {
  it('carga la lista', () => {
    const state = pedidosReducer(estadoInicial, {
      type: 'CARGA_LISTA',
      pedidos: [pedido(1)],
    });
    expect(state.cargando).toBe(false);
    expect(state.pedidos).toHaveLength(1);
  });

  it('agrega, actualiza y elimina', () => {
    const creado = pedidosReducer(estadoInicial, {
      type: 'AGREGAR',
      pedido: pedido(1),
    });
    const editado = pedidosReducer(creado, {
      type: 'ACTUALIZAR',
      id: 1,
      cambios: { estado: 'ENTREGADO', prioridad: 'ALTA' },
    });
    expect(editado.pedidos[0].estado).toBe('ENTREGADO');
    expect(editado.pedidos[0].prioridad).toBe('ALTA');
    expect(editado.pedidos[0].clienteNombre).toBe(datos.clienteNombre);

    const eliminado = pedidosReducer(editado, { type: 'ELIMINAR', id: 1 });
    expect(eliminado.pedidos).toHaveLength(0);
  });
});

describe('servicio', () => {
  it('arma el pedido con id siguiente y limpia textos', () => {
    const nuevo = construirPedido(
      { ...datos, clienteNombre: '  Café Ayni  ' },
      [pedido(1), pedido(7)],
      2,
    );
    expect(nuevo.id).toBe(8);
    expect(nuevo.estado).toBe('PENDIENTE');
    expect(nuevo.clienteNombre).toBe('Café Ayni');
    expect(nuevo.usuarioId).toBe(2);
  });

  it('empieza en 1 sin pedidos', () => {
    expect(construirPedido(datos, [], 1).id).toBe(1);
  });
});

describe('validaciones', () => {
  it('acepta datos correctos', () => {
    expect(tieneErrores(validarPedido(datos))).toBe(false);
  });

  it('marca cada campo incorrecto', () => {
    const errores = validarPedido({
      ...datos,
      clienteNombre: 'a',
      telefono: '12345',
      producto: ' ',
      descripcion: 'corta',
    });
    expect(Object.keys(errores).sort()).toEqual([
      'clienteNombre',
      'descripcion',
      'producto',
      'telefono',
    ]);
  });
});

describe('filtros', () => {
  const lista = [
    pedido(1, { clienteNombre: 'Cafetería Del Parque' }),
    pedido(2, { estado: 'ENTREGADO', producto: 'Horno convector Unox' }),
    pedido(3, { estado: 'EN_PREPARACION' }),
  ];

  it('filtra por estado', () => {
    const resultado = filtrarPedidos(lista, 'ENTREGADO', '');
    expect(resultado.map(item => item.id)).toEqual([2]);
  });

  it('busca sin importar tildes ni mayusculas', () => {
    expect(filtrarPedidos(lista, 'TODOS', 'CAFETERIA')[0].id).toBe(1);
    expect(filtrarPedidos(lista, 'TODOS', 'horno')[0].id).toBe(2);
    expect(filtrarPedidos(lista, 'TODOS', formatearId(3))[0].id).toBe(3);
    expect(filtrarPedidos(lista, 'ENTREGADO', 'cafeteria')).toHaveLength(0);
  });

  it('ordena del mas reciente al mas antiguo', () => {
    expect(filtrarPedidos(lista, 'TODOS', '').map(item => item.id)).toEqual([
      3, 2, 1,
    ]);
  });

  it('no cambia la lista original', () => {
    filtrarPedidos(lista, 'TODOS', '');
    expect(lista[0].id).toBe(1);
  });

  it('cuenta por estado', () => {
    expect(contarPorEstado(lista)).toEqual({
      TODOS: 3,
      PENDIENTE: 1,
      EN_PREPARACION: 1,
      ENTREGADO: 1,
    });
  });
});

describe('cuentas', () => {
  it('cada cuenta ve solo sus pedidos', () => {
    const lista = [pedido(1), pedido(2, { usuarioId: 2 }), pedido(3)];
    expect(pedidosDeUsuario(lista, 1).map(item => item.id)).toEqual([1, 3]);
    expect(pedidosDeUsuario(lista, 2).map(item => item.id)).toEqual([2]);
    expect(pedidosDeUsuario(lista, 3)).toHaveLength(0);
    expect(pedidosDeUsuario(lista, undefined)).toHaveLength(0);
  });
});

describe('edicion', () => {
  it('devuelve solo lo que cambio', () => {
    const base = pedido(1);
    expect(
      obtenerCambios(base, {
        estado: base.estado,
        prioridad: 'ALTA',
        descripcion: `${base.descripcion} `,
      }),
    ).toEqual({ prioridad: 'ALTA' });
  });
});

describe('iconos', () => {
  it('existen en la fuente', () => {
    const glifos = require('react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');
    TIPOS.forEach(tipo => expect(glifos[tipo.icono]).toBeDefined());
  });
});
