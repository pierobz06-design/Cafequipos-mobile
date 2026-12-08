import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Producto } from '../models/producto';
import { buscarOpcion, TIPOS } from '../utils/constants';
import { formatearPrecio } from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { IconoTipo } from './IconoTipo';

// tarjeta de producto del catalogo
export const ProductoCard = memo(({ producto }: { producto: Producto }) => (
  <View style={styles.card}>
    {producto.imagen ? (
      <Image
        source={{ uri: producto.imagen }}
        style={styles.foto}
        resizeMode="contain"
        accessibilityLabel={`Foto de ${producto.nombre}`}
      />
    ) : (
      <IconoTipo opcion={buscarOpcion(TIPOS, producto.tipo)} />
    )}
    <View style={styles.textos}>
      <Text style={styles.marca}>{producto.marca}</Text>
      <Text style={styles.nombre}>{producto.nombre}</Text>
      {producto.descripcion !== '' && (
        <Text style={styles.descripcion} numberOfLines={2}>
          {producto.descripcion}
        </Text>
      )}
      <Text style={styles.precio}>{formatearPrecio(producto.precio)}</Text>
    </View>
  </View>
));

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: espacios.md,
    padding: espacios.lg,
    borderRadius: radios.lg,
    backgroundColor: colores.superficie,
    ...sombra,
  },
  foto: {
    width: 88,
    height: 88,
    borderRadius: radios.md,
    backgroundColor: colores.superficie,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  marca: {
    fontSize: letras.pequena,
    fontWeight: '700',
    color: colores.secundario,
    textTransform: 'uppercase',
  },
  nombre: {
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.texto,
  },
  descripcion: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  precio: {
    marginTop: espacios.xs,
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.primario,
  },
});
