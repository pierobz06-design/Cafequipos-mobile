import { DatosRegistro } from '../src/models/usuario';
import { CARGOS } from '../src/utils/constants';
import {
  limpiarNombre,
  mensajeErrorAuth,
  normalizarUsuario,
  obtenerIniciales,
  primerNombre,
} from '../src/utils/usuarios';
import {
  tieneErrores,
  validarLogin,
  validarRegistro,
} from '../src/utils/validaciones';

const registro: DatosRegistro = {
  nombre: '  Piero   Baldeón Zelada ',
  usuario: 'PBaldeon',
  correo: 'pbaldeon@cafequipos.pe',
  telefono: '934781256',
  cargo: 'ALMACEN',
  clave: 'Molino2026',
  confirmarClave: 'Molino2026',
};

describe('inicio de sesion', () => {
  it('pide correo valido y contraseña', () => {
    expect(
      Object.keys(validarLogin({ correo: 'pbaldeon', clave: '' })).sort(),
    ).toEqual(['clave', 'correo']);
    expect(
      tieneErrores(
        validarLogin({ correo: ' PBaldeon@Cafequipos.pe ', clave: 'x' }),
      ),
    ).toBe(false);
  });

  it('traduce los errores de Firebase', () => {
    expect(mensajeErrorAuth('auth/invalid-credential')).toBe(
      'Correo o contraseña incorrectos',
    );
    expect(mensajeErrorAuth('auth/network-request-failed')).toMatch(
      /conexión/,
    );
    expect(mensajeErrorAuth('tiempo-agotado')).toMatch(/conexión/);
    expect(mensajeErrorAuth('otro')).toBe(
      'No se pudo completar. Intenta otra vez',
    );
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
      usuario: 'pb',
      correo: 'pbaldeon@',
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

  it('limpia nombre y usuario', () => {
    expect(limpiarNombre(registro.nombre)).toBe('Piero Baldeón Zelada');
    expect(normalizarUsuario(registro.usuario)).toBe('pbaldeon');
  });
});

describe('perfil', () => {
  it('arma iniciales y primer nombre', () => {
    expect(obtenerIniciales('Piero Baldeón Zelada')).toBe('PB');
    expect(primerNombre(' Piero Baldeón')).toBe('Piero');
  });

  it('iconos de areas existen', () => {
    const glifos = require('react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');
    CARGOS.forEach(cargo => expect(glifos[cargo.icono]).toBeDefined());
  });
});
