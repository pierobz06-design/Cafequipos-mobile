import React, { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras } from '../utils/theme';

interface Props {
  titulo: string;
  mensaje: string;
  icono?: string;
  children?: ReactNode;
}

// lista sin resultados o con error
export const EstadoVacio = ({
  titulo,
  mensaje,
  icono = 'clipboard-text-search-outline',
  children,
}: Props) => (
  <View style={styles.contenedor}>
    <Icon name={icono} size={56} color={colores.secundario} />
    <Text style={styles.titulo}>{titulo}</Text>
    <Text style={styles.mensaje}>{mensaje}</Text>
    {children}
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
