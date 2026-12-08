import { estadoInicial, pedidosReducer } from '../src/context/pedidosReducer';
import { FormularioPedido, Pedido } from '../src/models/pedido';
import { ESTADOS, ESTADOS_FLUJO, TIPOS } from '../src/utils/constants';
import {
  calcularTotal,
  construirPedido,
  contarPorEstado,
  datosDelFormulario,
  filtrarPedidos,
  formatearId,
  formatearPrecio,
  generarId,
  obtenerCambios,
} from '../src/utils/pedidos';
import {
  soloMonto,
  tieneErrores,
  validarPedido,
} from '../src/utils/validaciones';

const form: FormularioPedido = {
  clienteNombre: '  Café Ayni ',
  telefono: '981064753',
  producto: 'Máquina de café automática Kalerm E30C PRO',
  tipo: 'CAFETERA',
  prioridad: 'MEDIA',
  cantidad: '2',
  precio: '1350.50',
  descripcion: 'Entregar antes del mediodía',
};

const pedido = (numero: number, cambios: Partial<Pedido> = {}): Pedido => ({
  ...construirPedido(
    datosDelFormulario(form),
    numero,
    'uid-1',
    `id-${numero}`,
    new Date(2026, 0, numero).toISOString(),
  ),
  ...cambios,
});

describe('reducer', () => {
  it('carga la lista con sus pendientes', () => {
    const state = pedidosReducer(estadoInicial, {
      type: 'CARGA_LISTA',
      pedidos: [pedido(1)],
      pendientes: 1,
    });
    expect(state.cargando).toBe(false);
    expect(state.pedidos).toHaveLength(1);
    expect(state.pendientes).toBe(1);
  });

  it('guarda el error y lo limpia al recargar', () => {
    const conError = pedidosReducer(estadoInicial, {
      type: 'CARGA_ERROR',
      error: 'falló',
    });
    expect(conError.error).toBe('falló');
    expect(pedidosReducer(conError, { type: 'CARGA_INICIO' }).error).toBe(
      undefined,
    );
  });

  it('marca la sincronizacion y limpia al cerrar sesion', () => {
    const sincronizando = pedidosReducer(estadoInicial, {
      type: 'SINCRONIZACION_INICIO',
    });
    expect(sincronizando.sincronizando).toBe(true);
    expect(pedidosReducer(sincronizando, { type: 'LIMPIAR' })).toEqual(
      estadoInicial,
    );
  });
});

describe('construir pedido', () => {
  it('limpia textos, convierte numeros y queda pendiente de subir', () => {
    const nuevo = pedido(8);
    expect(nuevo.clienteNombre).toBe('Café Ayni');
    expect(nuevo.cantidad).toBe(2);
    expect(nuevo.precio).toBe(1350.5);
    expect(nuevo.estado).toBe('PENDIENTE');
    expect(nuevo.usuarioId).toBe('uid-1');
    expect(nuevo.sincronizado).toBe(false);
    expect(nuevo.comprobanteUrl).toBe('');
    expect(nuevo.comprobanteLocal).toBe('');
    expect(nuevo.fechaActualizacion).toBe(nuevo.fechaRegistro);
  });

  it('genera ids de 20 caracteres distintos', () => {
    const ids = new Set(Array.from({ length: 200 }, generarId));
    expect(ids.size).toBe(200);
    ids.forEach(id => expect(id).toMatch(/^[A-Za-z0-9]{20}$/));
  });
});

describe('validaciones', () => {
  it('acepta datos correctos', () => {
    expect(tieneErrores(validarPedido(form))).toBe(false);
  });

  it('marca cada campo incorrecto', () => {
    const errores = validarPedido({
      ...form,
      clienteNombre: 'a',
      telefono: '12345',
      producto: ' ',
      cantidad: '0',
      precio: '',
      descripcion: 'corta',
    });
    expect(Object.keys(errores).sort()).toEqual([
      'cantidad',
      'clienteNombre',
      'descripcion',
      'precio',
      'producto',
      'telefono',
    ]);
  });

  it('limita cantidad y precio', () => {
    expect(validarPedido({ ...form, cantidad: '100' }).cantidad).toBeDefined();
    expect(validarPedido({ ...form, precio: '0' }).precio).toBeDefined();
    expect(validarPedido({ ...form, precio: '600000' }).precio).toBeDefined();
  });

  it('deja solo montos con 2 decimales', () => {
    expect(soloMonto('1,234.567')).toBe('1.23');
    expect(soloMonto('12a50')).toBe('1250');
    expect(soloMonto('3500,5')).toBe('3500.5');
  });
});

describe('filtros', () => {
  const lista = [
    pedido(1, { clienteNombre: 'Cafetería Del Parque' }),
    pedido(2, { estado: 'ENTREGADO', producto: 'Licuadora encapsulada Wooil HIMIX 3300' }),
    pedido(3, { estado: 'EN_PREPARACION' }),
    pedido(4, { estado: 'CANCELADO' }),
  ];

  it('filtra por estado', () => {
    expect(filtrarPedidos(lista, 'ENTREGADO', '').map(p => p.numero)).toEqual(
      [2],
    );
    expect(filtrarPedidos(lista, 'CANCELADO', '').map(p => p.numero)).toEqual(
      [4],
    );
  });

  it('busca sin importar tildes ni mayusculas', () => {
    expect(filtrarPedidos(lista, 'TODOS', 'CAFETERIA')[0].numero).toBe(1);
    expect(filtrarPedidos(lista, 'TODOS', 'HIMIX')[0].numero).toBe(2);
    expect(filtrarPedidos(lista, 'TODOS', formatearId(3))[0].numero).toBe(3);
    expect(filtrarPedidos(lista, 'ENTREGADO', 'cafeteria')).toHaveLength(0);
  });

  it('ordena del mas reciente al mas antiguo', () => {
    expect(filtrarPedidos(lista, 'TODOS', '').map(p => p.numero)).toEqual([
      4, 3, 2, 1,
    ]);
  });

  it('cuenta por estado', () => {
    expect(contarPorEstado(lista)).toEqual({
      TODOS: 4,
      PENDIENTE: 1,
      EN_PREPARACION: 1,
      ENTREGADO: 1,
      CANCELADO: 1,
    });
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
        cantidad: '2',
        precio: '1350.50',
      }),
    ).toEqual({ prioridad: 'ALTA' });
  });

  it('detecta cambios de cantidad y precio', () => {
    const base = pedido(1);
    expect(
      obtenerCambios(base, {
        estado: 'CANCELADO',
        prioridad: base.prioridad,
        descripcion: base.descripcion,
        cantidad: '3',
        precio: '8000',
      }),
    ).toEqual({ estado: 'CANCELADO', cantidad: 3, precio: 8000 });
  });
});

describe('formatos', () => {
  it('calcula el total y lo muestra en dolares', () => {
    expect(calcularTotal({ cantidad: 3, precio: 0.1 })).toBe(0.3);
    expect(formatearPrecio(17801)).toBe('US$ 17,801.00');
    expect(formatearPrecio(1234567.5)).toBe('US$ 1,234,567.50');
    expect(formatearId(7)).toBe('#0007');
  });
});

describe('iconos', () => {
  it('existen en la fuente', () => {
    const glifos = require('react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');
    [...TIPOS, ...ESTADOS].forEach(opcion =>
      expect(glifos[opcion.icono]).toBeDefined(),
    );
    [
      'cloud-check-outline',
      'cloud-upload-outline',
      'wifi-off',
      'storefront-outline',
      'restore',
      'close-circle-outline',
      'cloud-alert',
      'database-alert-outline',
      'package-variant',
    ].forEach(nombre => expect(glifos[nombre]).toBeDefined());
  });

  it('los iconos escritos en pantallas y componentes existen', () => {
    const fs = require('fs');
    const path = require('path');
    const glifos = require('react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');
    const carpetas = ['screens', 'components', 'context'];
    const usados: string[] = [];
    carpetas.forEach(carpeta => {
      const dir = path.resolve('src', carpeta);
      fs.readdirSync(dir).forEach((archivo: string) => {
        const codigo = fs.readFileSync(path.join(dir, archivo), 'utf8');
        const patron = /(?:icono|name)=(?:\{\s*)?["']([a-z0-9-]+)["']/g;
        let m;
        while ((m = patron.exec(codigo))) {
          usados.push(m[1]);
        }
      });
    });
    expect(usados.length).toBeGreaterThan(10);
    expect(usados.filter(nombre => glifos[nombre] === undefined)).toEqual([]);
  });

  it('la linea de avance no incluye cancelado', () => {
    expect(ESTADOS_FLUJO.map(e => e.valor)).toEqual([
      'PENDIENTE',
      'EN_PREPARACION',
      'ENTREGADO',
    ]);
  });
});
