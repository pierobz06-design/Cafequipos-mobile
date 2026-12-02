import { authReducer, estadoInicialAuth } from '../src/context/authReducer';
import { DatosRegistro } from '../src/models/usuario';
import {
  buscarCuenta,
  buscarDuplicados,
  construirCuenta,
} from '../src/services/authService';
import { CARGOS } from '../src/utils/constants';
import { obtenerIniciales, primerNombre } from '../src/utils/usuarios';
import {
  tieneErrores,
  validarLogin,
  validarRegistro,
} from '../src/utils/validaciones';

const registro: DatosRegistro = {
  nombre: '  Piero   Alonso Zelada ',
  usuario: 'PZelada',
  correo: 'pzelada@cafequipos.pe',
  telefono: '934781256',
  cargo: 'ALMACEN',
  clave: 'Molino2026',
  confirmarClave: 'Molino2026',
};

const { cuentas } = estadoInicialAuth;

describe('inicio de sesion', () => {
  it('entra con usuario o correo', () => {
    expect(
      buscarCuenta(cuentas, { usuario: 'pbaldeon', clave: 'Cafe2026' }),
    ).toBeDefined();
    expect(
      buscarCuenta(cuentas, {
        usuario: ' PBaldeon@Cafequipos.pe ',
        clave: 'Cafe2026',
      }),
    ).toBeDefined();
  });

  it('rechaza contraseña incorrecta', () => {
    expect(
      buscarCuenta(cuentas, { usuario: 'pbaldeon', clave: 'cafe2026' }),
    ).toBeUndefined();
    expect(
      buscarCuenta(cuentas, { usuario: 'otro', clave: 'Cafe2026' }),
    ).toBeUndefined();
  });

  it('pide los dos campos', () => {
    expect(
      Object.keys(validarLogin({ usuario: ' ', clave: '' })).sort(),
    ).toEqual(['clave', 'usuario']);
  });
});

describe('registro', () => {
  it('acepta datos correctos', () => {
    expect(tieneErrores(validarRegistro(registro))).toBe(false);
  });

  it('marca cada campo incorrecto', () => {
    const errores = validarRegistro({
      ...registro,
      nombre: 'Piero',
      usuario: 'mt',
      correo: 'pzelada@',
      telefono: '834781256',
      clave: 'solotexto',
      confirmarClave: 'otra',
    });
    expect(Object.keys(errores).sort()).toEqual([
      'clave',
      'confirmarClave',
      'correo',
      'nombre',
      'telefono',
      'usuario',
    ]);
  });

  it('no deja repetir usuario ni correo', () => {
    const errores = buscarDuplicados(cuentas, {
      ...registro,
      usuario: 'PBALDEON',
      correo: 'pbaldeon@cafequipos.pe',
    });
    expect(Object.keys(errores).sort()).toEqual(['correo', 'usuario']);
    expect(tieneErrores(buscarDuplicados(cuentas, registro))).toBe(false);
  });

  it('arma la cuenta limpia', () => {
    const cuenta = construirCuenta(registro, cuentas);
    expect(cuenta.id).toBe(2);
    expect(cuenta.nombre).toBe('Piero Alonso Zelada');
    expect(cuenta.usuario).toBe('pzelada');
  });
});

describe('sesion', () => {
  it('registra, cierra e inicia sesion', () => {
    const cuenta = construirCuenta(registro, cuentas);
    const registrado = authReducer(estadoInicialAuth, {
      type: 'REGISTRAR',
      cuenta,
    });
    expect(registrado.cuentas).toHaveLength(2);
    expect(registrado.usuario?.usuario).toBe('pzelada');
    expect(registrado.usuario).not.toHaveProperty('clave');

    const cerrado = authReducer(registrado, { type: 'CERRAR_SESION' });
    expect(cerrado.usuario).toBeNull();
    expect(cerrado.cuentas).toHaveLength(2);

    expect(
      buscarCuenta(cerrado.cuentas, {
        usuario: 'pzelada',
        clave: 'Molino2026',
      }),
    ).toBeDefined();
  });

  it('arma iniciales y primer nombre', () => {
    expect(obtenerIniciales('Piero Baldeón Zelada')).toBe('PB');
    expect(primerNombre(' Piero Baldeón')).toBe('Piero');
  });

  it('iconos de areas existen', () => {
    const glifos = require('react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');
    CARGOS.forEach(cargo => expect(glifos[cargo.icono]).toBeDefined());
  });
});
