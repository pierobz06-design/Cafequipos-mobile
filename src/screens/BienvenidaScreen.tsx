import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Boton } from '../components/Boton';
import { ScreenProps } from '../navigation/types';
import { colores, espacios, letras, radios } from '../utils/theme';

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
        <View style={styles.logo}>
          <Icon name="coffee" size={56} color={colores.primario} />
        </View>
        <Text style={styles.titulo}>Cafequipos</Text>
        <Text style={styles.subtitulo}>
          Organiza los pedidos de equipos para cafetería y revisa su avance en
          un solo lugar.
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
    backgroundColor: colores.primarioOscuro,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacios.md,
  },
  logo: {
    width: 104,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radios.total,
    backgroundColor: colores.acento,
  },
  titulo: {
    fontSize: letras.grande,
    fontWeight: '800',
    color: colores.textoClaro,
  },
  subtitulo: {
    fontSize: letras.media,
    color: colores.superficieSuave,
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
