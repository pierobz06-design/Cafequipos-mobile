import React from 'react';
import { StyleSheet, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { OpcionVisual, TipoEquipo } from '../models/pedido';
import { radios } from '../utils/theme';

// icono por tipo de equipo
export const IconoTipo = ({ opcion }: { opcion: OpcionVisual<TipoEquipo> }) => (
  <View style={[styles.circulo, { backgroundColor: opcion.fondo }]}>
    <Icon name={opcion.icono} size={24} color={opcion.color} />
  </View>
);

const styles = StyleSheet.create({
  circulo: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radios.md,
  },
});
