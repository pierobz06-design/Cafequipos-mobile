import React from 'react';
import { Image, ImageSourcePropType, StyleSheet } from 'react-native';
import { TipoEquipo } from '../models/pedido';
import { colores, radios } from '../utils/theme';

// foto de cada categoria de la tienda, va dentro de la app (sirve sin internet)
const FOTO_CATEGORIA: Record<TipoEquipo, ImageSourcePropType> = {
  CAFETERA: require('../assets/categorias/cafe.jpg'),
  MOLINO: require('../assets/categorias/cafe.jpg'),
  LICUADORA: require('../assets/categorias/licuadoras.jpg'),
  DISPENSADOR: require('../assets/categorias/dispensadores.jpg'),
  HORNO: require('../assets/categorias/hornos.jpg'),
  MEDICION: require('../assets/categorias/medicion.jpg'),
};

interface Props {
  uri?: string; // foto adjunta o del catalogo
  tipo: TipoEquipo;
  tamano?: number;
}

// siempre hay imagen: la del producto o, si no tiene, la de su categoria
export const FotoProducto = ({ uri, tipo, tamano = 48 }: Props) => (
  <Image
    source={uri ? { uri } : FOTO_CATEGORIA[tipo]}
    defaultSource={FOTO_CATEGORIA[tipo] as number}
    style={[styles.foto, { width: tamano, height: tamano }]}
    resizeMode="contain"
  />
);

const styles = StyleSheet.create({
  foto: {
    borderRadius: radios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
  },
});
