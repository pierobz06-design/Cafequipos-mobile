import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras } from '../utils/theme';

interface Props {
  titulo: string;
  mensaje: string;
}

// lista sin resultados
export const EstadoVacio = ({ titulo, mensaje }: Props) => (
  <View style={styles.contenedor}>
    <Icon
      name="clipboard-text-search-outline"
      size={56}
      color={colores.secundario}
    />
    <Text style={styles.titulo}>{titulo}</Text>
    <Text style={styles.mensaje}>{mensaje}</Text>
  </View>
);

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    gap: espacios.sm,
    padding: espacios.xxl,
  },
  titulo: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
  },
  mensaje: {
    fontSize: letras.normal,
    color: colores.textoSuave,
    textAlign: 'center',
  },
});
