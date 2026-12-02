import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { FiltroEstado } from '../models/pedido';
import { ESTADOS } from '../utils/constants';
import { colores, espacios, letras, radios } from '../utils/theme';
import { PressableAnimado } from './PressableAnimado';

interface Props {
  valor: FiltroEstado;
  conteo: Record<FiltroEstado, number>;
  onChange: (filtro: FiltroEstado) => void;
}

const FILTROS: { valor: FiltroEstado; etiqueta: string }[] = [
  { valor: 'TODOS', etiqueta: 'Todos' },
  ...ESTADOS.map(({ valor, etiqueta }) => ({ valor, etiqueta })),
];

// filtros por estado
export const FiltroEstados = ({ valor, conteo, onChange }: Props) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
    style={styles.scroll}
    contentContainerStyle={styles.fila}>
    {FILTROS.map(filtro => {
      const activo = filtro.valor === valor;
      return (
        <PressableAnimado
          key={filtro.valor}
          onPress={() => onChange(filtro.valor)}
          accessibilityState={{ selected: activo }}
          style={[styles.filtro, activo && styles.activo]}>
          <Text style={[styles.texto, activo && styles.textoActivo]}>
            {`${filtro.etiqueta} (${conteo[filtro.valor]})`}
          </Text>
        </PressableAnimado>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  fila: {
    gap: espacios.sm,
    paddingHorizontal: espacios.lg,
  },
  filtro: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.total,
    backgroundColor: colores.superficie,
  },
  activo: {
    backgroundColor: colores.primario,
    borderColor: colores.primario,
  },
  texto: {
    fontSize: letras.normal,
    color: colores.texto,
  },
  textoActivo: {
    color: colores.textoClaro,
    fontWeight: '700',
  },
});
