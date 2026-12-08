import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Pedido } from '../models/pedido';
import { buscarOpcion, ESTADOS, PRIORIDADES, TIPOS } from '../utils/constants';
import {
  calcularTotal,
  formatearFecha,
  formatearId,
  formatearPrecio,
} from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { Chip } from './Chip';
import { IconoTipo } from './IconoTipo';
import { PressableAnimado } from './PressableAnimado';

interface Props {
  pedido: Pedido;
  onPress: (id: string) => void;
  foto?: string; // foto adjunta o del catalogo; sin foto se ve el icono del tipo
}

// tarjeta de pedido
export const PedidoCard = memo(({ pedido, onPress, foto }: Props) => (
  <PressableAnimado
    onPress={() => onPress(pedido.id)}
    accessibilityLabel={`Pedido de ${pedido.clienteNombre}`}
    style={styles.card}>
    <View style={styles.cabecera}>
      {foto ? (
        <Image source={{ uri: foto }} style={styles.foto} resizeMode="cover" />
      ) : (
        <IconoTipo opcion={buscarOpcion(TIPOS, pedido.tipo)} />
      )}
      <View style={styles.titulos}>
        <Text style={styles.cliente} numberOfLines={1}>
          {pedido.clienteNombre}
        </Text>
        <Text style={styles.producto} numberOfLines={1}>
          {`${pedido.cantidad} × ${pedido.producto}`}
        </Text>
      </View>
      <Icon name="chevron-right" size={24} color={colores.textoSuave} />
    </View>

    <View style={styles.chips}>
      <Chip opcion={buscarOpcion(ESTADOS, pedido.estado)} />
      <Chip opcion={buscarOpcion(PRIORIDADES, pedido.prioridad)} />
      <Text style={styles.total}>{formatearPrecio(calcularTotal(pedido))}</Text>
    </View>

    <View style={styles.pie}>
      <View style={styles.codigo}>
        <Text style={styles.meta}>{formatearId(pedido.numero)}</Text>
        {/* nube con flecha: guardado solo en el celular */}
        <Icon
          name={pedido.sincronizado ? 'cloud-check-outline' : 'cloud-upload-outline'}
          size={16}
          color={pedido.sincronizado ? colores.exito : colores.aviso}
          accessibilityLabel={
            pedido.sincronizado ? 'Sincronizado' : 'Pendiente de sincronizar'
          }
        />
      </View>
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
  foto: {
    width: 48,
    height: 48,
    borderRadius: radios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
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
    alignItems: 'center',
    gap: espacios.sm,
  },
  total: {
    marginLeft: 'auto',
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.primario,
  },
  codigo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.xs,
  },
  pie: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: {
    fontSize: letras.pequena,
    color: colores.textoSuave,
  },
});
