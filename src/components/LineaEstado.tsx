import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { EstadoPedido } from '../models/pedido';
import { ESTADOS_FLUJO as ESTADOS } from '../utils/constants';
import { colores, espacios, letras, radios } from '../utils/theme';

interface Props {
  valor: EstadoPedido;
  onChange: (estado: EstadoPedido) => void;
}

// avance del pedido (cancelado se marca aparte)
export const LineaEstado = ({ valor, onChange }: Props) => {
  const posicion = ESTADOS.findIndex(estado => estado.valor === valor);

  return (
    <View style={styles.fila}>
      {ESTADOS.map((estado, indice) => {
        const alcanzado = indice <= posicion;
        const activo = indice === posicion;
        return (
          <Pressable
            key={estado.valor}
            accessibilityRole="button"
            accessibilityLabel={estado.etiqueta}
            accessibilityState={{ selected: activo }}
            onPress={() => onChange(estado.valor)}
            style={[styles.paso, { zIndex: ESTADOS.length - indice }]}>
            {indice > 0 && (
              <View
                style={[
                  styles.linea,
                  alcanzado && { backgroundColor: estado.color },
                ]}
              />
            )}
            <View
              style={[
                styles.circulo,
                alcanzado && {
                  backgroundColor: estado.color,
                  borderColor: estado.color,
                },
              ]}>
              <Icon
                name={estado.icono}
                size={20}
                color={alcanzado ? colores.textoClaro : colores.textoSuave}
              />
            </View>
            <Text
              style={[
                styles.texto,
                activo && styles.textoActivo,
                activo && { color: estado.color },
              ]}>
              {estado.etiqueta}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const TAM_CIRCULO = 40;

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
  },
  paso: {
    flex: 1,
    alignItems: 'center',
    gap: espacios.xs,
    minHeight: 48,
  },
  linea: {
    position: 'absolute',
    top: TAM_CIRCULO / 2 - 1,
    left: '-50%',
    width: '100%',
    height: 2,
    backgroundColor: colores.borde,
  },
  circulo: {
    width: TAM_CIRCULO,
    height: TAM_CIRCULO,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.total,
    backgroundColor: colores.superficie,
  },
  texto: {
    fontSize: letras.pequena,
    color: colores.textoSuave,
    textAlign: 'center',
  },
  textoActivo: {
    fontWeight: '700',
  },
});
