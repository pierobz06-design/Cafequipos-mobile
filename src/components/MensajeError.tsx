import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colores, letras } from '../utils/theme';

export const MensajeError = ({ mensaje }: { mensaje?: string }) =>
  mensaje ? (
    <Text accessibilityLiveRegion="polite" style={styles.error}>
      {mensaje}
    </Text>
  ) : null;

const styles = StyleSheet.create({
  error: {
    color: colores.error,
    fontSize: letras.pequena,
    fontWeight: '500',
  },
});
