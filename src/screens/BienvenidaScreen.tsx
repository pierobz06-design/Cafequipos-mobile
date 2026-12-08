import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton } from '../components/Boton';
import { ScreenProps } from '../navigation/types';
import { colores, espacios, letras } from '../utils/theme';

const LOGO = require('../assets/logo.png');

export const BienvenidaScreen = ({ navigation }: ScreenProps<'Bienvenida'>) => {
  const aparicion = useRef(new Animated.Value(0)).current;

  // animacion de entrada
  useEffect(() => {
    Animated.timing(aparicion, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [aparicion]);

  return (
    <SafeAreaView style={styles.pantalla}>
      <StatusBar barStyle="light-content" />
      <Animated.View style={[styles.centro, { opacity: aparicion }]}>
        <Image
          source={LOGO}
          style={styles.logo}
          accessibilityLabel="Logo de Cafequipos"
        />
        <Text style={styles.titulo}>Pedidos Cafequipos</Text>
        <Text style={styles.subtitulo}>
          Registra los pedidos de máquinas de café, licuadoras y equipos de
          barra, aunque estés sin señal.
        </Text>
      </Animated.View>
      <View style={styles.acciones}>
        <Boton
          titulo="Iniciar sesión"
          icono="login"
          variante="acento"
          onPress={() => navigation.navigate('Login')}
        />
        <Pressable
          onPress={() => navigation.navigate('Registro')}
          accessibilityRole="button"
          style={styles.enlace}>
          <Text style={styles.textoEnlace}>Crear una cuenta</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    padding: espacios.xl,
    backgroundColor: colores.secundario,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacios.md,
  },
  logo: {
    width: 180,
    height: 180,
  },
  titulo: {
    fontSize: letras.grande,
    fontWeight: '800',
    color: colores.textoClaro,
  },
  subtitulo: {
    fontSize: letras.media,
    color: colores.textoClaro,
    textAlign: 'center',
  },
  acciones: {
    gap: espacios.sm,
  },
  enlace: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoEnlace: {
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.textoClaro,
  },
});
