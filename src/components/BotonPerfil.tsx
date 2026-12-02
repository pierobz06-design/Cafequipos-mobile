import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/types';
import { obtenerIniciales } from '../utils/usuarios';
import { colores, letras, radios } from '../utils/theme';

// avatar de la cabecera que abre el perfil
export const BotonPerfil = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { usuario } = useAuth();

  if (!usuario) {
    return null;
  }
  return (
    <Pressable
      onPress={() => navigation.navigate('Perfil')}
      accessibilityRole="button"
      accessibilityLabel="Ver mi perfil"
      hitSlop={8}
      style={styles.avatar}>
      <Text style={styles.iniciales}>{obtenerIniciales(usuario.nombre)}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  avatar: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radios.total,
    backgroundColor: colores.acento,
  },
  iniciales: {
    fontSize: letras.normal,
    fontWeight: '700',
    color: colores.primarioOscuro,
  },
});
