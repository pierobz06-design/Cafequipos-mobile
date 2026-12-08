import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { MensajeError } from '../components/MensajeError';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DatosLogin, ErroresLogin } from '../models/usuario';
import { ScreenProps } from '../navigation/types';
import { colores, espacios, letras, radios } from '../utils/theme';
import { primerNombre } from '../utils/usuarios';
import { tieneErrores, validarLogin } from '../utils/validaciones';

const LOGO = require('../assets/logo.png');

export const LoginScreen = ({ navigation }: ScreenProps<'Login'>) => {
  const { iniciarSesion } = useAuth();
  const { mostrarToast } = useToast();

  // estados del formulario
  const [form, setForm] = useState<DatosLogin>({ correo: '', clave: '' });
  const [errores, setErrores] = useState<ErroresLogin>({});
  const [errorAcceso, setErrorAcceso] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo: keyof DatosLogin, valor: string) => {
    setForm(actual => ({ ...actual, [campo]: valor }));
    setErrores(actual => ({ ...actual, [campo]: undefined }));
    setErrorAcceso(undefined);
  };

  // validar y entrar
  const ingresar = async () => {
    const nuevosErrores = validarLogin(form);
    setErrores(nuevosErrores);
    if (tieneErrores(nuevosErrores) || enviando) {
      return;
    }
    setEnviando(true);
    try {
      const usuario = await iniciarSesion(form);
      mostrarToast(`Hola, ${primerNombre(usuario.nombre)}`);
    } catch (error) {
      setEnviando(false);
      setErrorAcceso((error as Error).message);
    }
  };

  return (
    <PantallaFormulario>
      <View style={styles.encabezado}>
        <View style={styles.logo}>
          <Image source={LOGO} style={styles.imagenLogo} />
        </View>
        <Text style={styles.titulo}>Hola de nuevo</Text>
        <Text style={styles.subtitulo}>
          Ingresa con tu cuenta para ver los pedidos.
        </Text>
      </View>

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
        returnKeyType="next"
      />
      <Campo
        etiqueta="Contraseña"
        placeholder="Tu contraseña"
        value={form.clave}
        onChangeText={texto => cambiar('clave', texto)}
        error={errores.clave}
        esClave
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        returnKeyType="go"
        onSubmitEditing={ingresar}
      />

      <MensajeError mensaje={errorAcceso} />
      <Boton
        titulo={enviando ? 'Ingresando...' : 'Ingresar'}
        icono="login"
        onPress={ingresar}
        cargando={enviando}
      />

      <Pressable
        onPress={() => navigation.replace('Registro')}
        accessibilityRole="link"
        style={styles.enlace}>
        <Text style={styles.textoEnlace}>
          ¿No tienes cuenta? <Text style={styles.resaltado}>Regístrate</Text>
        </Text>
      </Pressable>
    </PantallaFormulario>
  );
};

const styles = StyleSheet.create({
  encabezado: {
    alignItems: 'center',
    gap: espacios.sm,
    paddingVertical: espacios.lg,
  },
  logo: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radios.total,
    backgroundColor: colores.secundario,
  },
  imagenLogo: {
    width: 56,
    height: 56,
  },
  titulo: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
  },
  subtitulo: {
    fontSize: letras.normal,
    color: colores.textoSuave,
    textAlign: 'center',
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
