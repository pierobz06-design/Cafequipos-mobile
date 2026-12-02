import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { OpcionVisual } from '../models/pedido';
import { espacios, letras, radios } from '../utils/theme';

interface Props<T> {
  opcion: OpcionVisual<T>;
}

// chip de estado o prioridad
export const Chip = <T,>({ opcion }: Props<T>) => (
  <View style={[styles.chip, { backgroundColor: opcion.fondo }]}>
    <Icon name={opcion.icono} size={14} color={opcion.color} />
    <Text style={[styles.texto, { color: opcion.color }]}>
      {opcion.etiqueta}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.xs,
    paddingHorizontal: espacios.sm,
    paddingVertical: espacios.xs,
    borderRadius: radios.total,
  },
  texto: {
    fontSize: letras.pequena,
    fontWeight: '700',
  },
});
