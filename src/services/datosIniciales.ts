import { Pedido } from '../models/pedido';
import { Cuenta } from '../models/usuario';

const haceHoras = (horas: number): string =>
  new Date(Date.now() - horas * 60 * 60 * 1000).toISOString();

// pedidos iniciales, todos de la cuenta de prueba
export const crearDatosIniciales = (): Pedido[] => [
  {
    id: 1,
    clienteNombre: 'Café Origen Barranco',
    telefono: '987412365',
    producto: 'Cafetera espresso La Marzocco Linea Mini',
    tipo: 'CAFETERA',
    prioridad: 'ALTA',
    descripcion:
      'Abren el sábado. Entregar e instalar el viernes en la mañana.',
    estado: 'PENDIENTE',
    fechaRegistro: haceHoras(2),
    usuarioId: 1,
  },
  {
    id: 2,
    clienteNombre: 'Cafetería Del Parque',
    telefono: '956238104',
    producto: 'Horno convector Unox XFT133',
    tipo: 'HORNO',
    prioridad: 'MEDIA',
    descripcion:
      'Horno para los postres de la vitrina. Confirmar las 3 bandejas.',
    estado: 'EN_PREPARACION',
    fechaRegistro: haceHoras(20),
    usuarioId: 1,
  },
  {
    id: 3,
    clienteNombre: 'Café Andino',
    telefono: '943517290',
    producto: 'Licuadora Vitamix The Quiet One',
    tipo: 'LICUADORA',
    prioridad: 'BAJA',
    descripcion: 'Licuadora para los frappés y jugos de la carta.',
    estado: 'ENTREGADO',
    fechaRegistro: haceHoras(50),
    usuarioId: 1,
  },
  {
    id: 4,
    clienteNombre: 'Café Ayni',
    telefono: '981064753',
    producto: 'Molino Mahlkönig E65S',
    tipo: 'MOLINO',
    prioridad: 'MEDIA',
    descripcion: 'Dejar calibrada la molienda para espresso.',
    estado: 'PENDIENTE',
    fechaRegistro: haceHoras(6),
    usuarioId: 1,
  },
];

// cuenta con la que se puede ingresar
export const crearCuentasIniciales = (): Cuenta[] => [
  {
    id: 1,
    nombre: 'Piero Baldeón Zelada',
    usuario: 'pbaldeon',
    correo: 'pbaldeon@cafequipos.pe',
    telefono: '912845376',
    cargo: 'VENTAS',
    clave: 'Cafe2026',
    fechaRegistro: new Date(2026, 2, 9, 9, 0).toISOString(),
  },
];
