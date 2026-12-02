import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Pedido } from '../models/pedido';
import { buscarOpcion, ESTADOS, PRIORIDADES, TIPOS } from '../utils/constants';
import { formatearFecha, formatearId } from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { Chip } from './Chip';
import { IconoTipo } from './IconoTipo';
import { PressableAnimado } from './PressableAnimado';

interface Props {
  pedido: Pedido;
  onPress: (id: number) => void;
}

// tarjeta de pedido
export const PedidoCard = memo(({ pedido, onPress }: Props) => (
  <PressableAnimado
    onPress={() => onPress(pedido.id)}
    accessibilityLabel={`Pedido de ${pedido.clienteNombre}`}
    style={styles.card}>
    <View style={styles.cabecera}>
      <IconoTipo opcion={buscarOpcion(TIPOS, pedido.tipo)} />
      <View style={styles.titulos}>
        <Text style={styles.cliente} numberOfLines={1}>
          {pedido.clienteNombre}
        </Text>
        <Text style={styles.producto} numberOfLines={1}>
          {pedido.producto}
        </Text>
      </View>
      <Icon name="chevron-right" size={24} color={colores.textoSuave} />
    </View>

    <View style={styles.chips}>
      <Chip opcion={buscarOpcion(ESTADOS, pedido.estado)} />
      <Chip opcion={buscarOpcion(PRIORIDADES, pedido.prioridad)} />
    </View>

    <View style={styles.pie}>
      <Text style={styles.meta}>{formatearId(pedido.id)}</Text>
      <Text style={styles.meta}>{formatearFecha(pedido.fechaRegistro)}</Text>
    </View>
  </PressableAnimado>
));

const styles = StyleSheet.create({
  card: {
    gap: espacios.md,
    padding: espacios.lg,
    borderRadius: radios.lg,
    backgroundColor: colores.superficie,
    ...sombra,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.md,
  },
  titulos: {
    flex: 1,
  },
  cliente: {
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.texto,
  },
  producto: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacios.sm,
  },
  pie: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    fontSize: letras.pequena,
    color: colores.textoSuave,
  },
});
