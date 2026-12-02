import React from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras, radios } from '../utils/theme';
import { PressableAnimado } from './PressableAnimado';

type Variante = 'primario' | 'acento' | 'peligro';

interface Props {
  titulo: string;
  onPress: () => void;
  icono?: string;
  variante?: Variante;
  deshabilitado?: boolean;
  cargando?: boolean;
}

export const Boton = ({
  titulo,
  onPress,
  icono,
  variante = 'primario',
  deshabilitado = false,
  cargando = false,
}: Props) => {
  const esPeligro = variante === 'peligro';
  const esAcento = variante === 'acento';
  const colorContenido = esPeligro
    ? colores.error
    : esAcento
    ? colores.primarioOscuro
    : colores.textoClaro;

  return (
    <PressableAnimado
      onPress={onPress}
      disabled={deshabilitado || cargando}
      accessibilityState={{ disabled: deshabilitado, busy: cargando }}
      style={[
        styles.boton,
        esPeligro && styles.peligro,
        esAcento && styles.acento,
        deshabilitado && styles.deshabilitado,
      ]}>
      {cargando ? (
        <ActivityIndicator size="small" color={colorContenido} />
      ) : (
        icono && <Icon name={icono} size={20} color={colorContenido} />
      )}
      <Text style={[styles.texto, { color: colorContenido }]}>{titulo}</Text>
    </PressableAnimado>
  );
};

const styles = StyleSheet.create({
  boton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacios.sm,
    paddingHorizontal: espacios.lg,
    borderRadius: radios.md,
    backgroundColor: colores.primario,
  },
  peligro: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.error,
  },
  acento: {
    backgroundColor: colores.acento,
  },
  deshabilitado: {
    opacity: 0.45,
  },
  texto: {
    fontSize: letras.media,
    fontWeight: '700',
  },
});
