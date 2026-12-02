import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { SelectorOpciones } from '../components/SelectorOpciones';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DatosRegistro, ErroresRegistro } from '../models/usuario';
import { ScreenProps } from '../navigation/types';
import { CARGOS } from '../utils/constants';
import { colores, letras } from '../utils/theme';
import { primerNombre } from '../utils/usuarios';
import {
  CLAVE_MIN,
  soloDigitos,
  tieneErrores,
  validarRegistro,
} from '../utils/validaciones';

const FORMULARIO_INICIAL: DatosRegistro = {
  nombre: '',
  usuario: '',
  correo: '',
  telefono: '',
  cargo: 'VENTAS',
  clave: '',
  confirmarClave: '',
};

export const RegistroScreen = ({ navigation }: ScreenProps<'Registro'>) => {
  const { registrar } = useAuth();
  const { mostrarToast } = useToast();

  // estados del formulario
  const [form, setForm] = useState<DatosRegistro>(FORMULARIO_INICIAL);
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [enviando, setEnviando] = useState(false);

  const cambiar = <K extends keyof DatosRegistro>(
    campo: K,
    valor: DatosRegistro[K],
  ) => {
    setForm(actual => ({ ...actual, [campo]: valor }));
    setErrores(actual => ({ ...actual, [campo]: undefined }));
  };

  // validar y crear la cuenta
  const crearCuenta = async () => {
    if (enviando) {
      return;
    }
    const nuevosErrores = validarRegistro(form);
    setErrores(nuevosErrores);
    if (tieneErrores(nuevosErrores)) {
      mostrarToast('Revisa los campos marcados', 'error');
      return;
    }
    setEnviando(true);
    try {
      await registrar(form);
      mostrarToast(`Cuenta creada. Hola, ${primerNombre(form.nombre)}`);
    } catch (error) {
      setEnviando(false);
      const campos = (error as { campos?: ErroresRegistro }).campos;
      if (campos) {
        setErrores(campos);
      }
      mostrarToast((error as Error).message, 'error');
    }
  };

  return (
    <PantallaFormulario>
      <Text style={styles.intro}>
        Completa tus datos para registrar pedidos en la app.
      </Text>
      <Campo
        etiqueta="Nombre completo"
        placeholder="Nombre y apellido"
        value={form.nombre}
        onChangeText={texto => cambiar('nombre', texto)}
        error={errores.nombre}
        autoCapitalize="words"
        autoComplete="name"
      />
      <Campo
        etiqueta="Usuario"
        placeholder="Ej. pbaldeon"
        value={form.usuario}
        onChangeText={texto =>
          cambiar('usuario', texto.toLowerCase().replace(/\s/g, ''))
        }
        error={errores.usuario}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        maxLength={20}
      />
      <Campo
        etiqueta="Correo"
        placeholder="nombre@correo.com"
        value={form.correo}
        onChangeText={texto => cambiar('correo', texto.replace(/\s/g, ''))}
        error={errores.correo}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
      />
      <Campo
        etiqueta="Teléfono"
        placeholder="9 dígitos"
        value={form.telefono}
        onChangeText={texto => cambiar('telefono', soloDigitos(texto))}
        error={errores.telefono}
        autoComplete="tel"
        keyboardType="phone-pad"
        maxLength={9}
      />
      <SelectorOpciones
        etiqueta="Área"
        opciones={CARGOS}
        valor={form.cargo}
        onChange={cargo => cambiar('cargo', cargo)}
      />
      <Campo
        etiqueta="Contraseña"
        placeholder={`Mínimo ${CLAVE_MIN} caracteres, con letras y números`}
        value={form.clave}
        onChangeText={texto => cambiar('clave', texto)}
        error={errores.clave}
        esClave
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
      />
      <Campo
        etiqueta="Confirmar contraseña"
        placeholder="Repite tu contraseña"
        value={form.confirmarClave}
        onChangeText={texto => cambiar('confirmarClave', texto)}
        error={errores.confirmarClave}
        esClave
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        returnKeyType="done"
        onSubmitEditing={crearCuenta}
      />
      <Boton
        titulo={enviando ? 'Creando cuenta...' : 'Crear cuenta'}
        icono="account-plus-outline"
        onPress={crearCuenta}
        cargando={enviando}
      />

      <Pressable
        onPress={() => navigation.replace('Login')}
        accessibilityRole="link"
        style={styles.enlace}>
        <Text style={styles.textoEnlace}>
          ¿Ya tienes cuenta? <Text style={styles.resaltado}>Inicia sesión</Text>
        </Text>
      </Pressable>
    </PantallaFormulario>
  );
};

const styles = StyleSheet.create({
  intro: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  enlace: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoEnlace: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  resaltado: {
    fontWeight: '700',
    color: colores.primario,
  },
});
