import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { OpcionVisual } from '../models/pedido';
import { colores, espacios, letras, radios } from '../utils/theme';
import { PressableAnimado } from './PressableAnimado';

interface Props<T> {
  etiqueta: string;
  opciones: OpcionVisual<T>[];
  valor: T;
  onChange: (valor: T) => void;
}

// selector de tipo o prioridad
export const SelectorOpciones = <T,>({
  etiqueta,
  opciones,
  valor,
  onChange,
}: Props<T>) => (
  <View style={styles.contenedor}>
    <Text style={styles.etiqueta}>{etiqueta}</Text>
    <View style={styles.fila}>
      {opciones.map(opcion => {
        const activo = opcion.valor === valor;
        return (
          <PressableAnimado
            key={opcion.etiqueta}
            onPress={() => onChange(opcion.valor)}
            accessibilityState={{ selected: activo }}
            style={[
              styles.opcion,
              activo && {
                backgroundColor: opcion.fondo,
                borderColor: opcion.color,
              },
            ]}>
            <Icon
              name={opcion.icono}
              size={18}
              color={activo ? opcion.color : colores.textoSuave}
            />
            <Text
              style={[
                styles.texto,
                activo && styles.textoActivo,
                activo && { color: opcion.color },
              ]}>
              {opcion.etiqueta}
            </Text>
          </PressableAnimado>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  contenedor: {
    gap: espacios.sm,
  },
  etiqueta: {
    fontSize: letras.normal,
    fontWeight: '600',
    color: colores.texto,
  },
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacios.sm,
  },
  opcion: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.xs,
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.total,
    backgroundColor: colores.superficie,
  },
  texto: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  textoActivo: {
    fontWeight: '700',
  },
});
