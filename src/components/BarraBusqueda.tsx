import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras, radios } from '../utils/theme';

interface Props {
  valor: string;
  onChange: (texto: string) => void;
}

export const BarraBusqueda = ({ valor, onChange }: Props) => (
  <View style={styles.barra}>
    <Icon name="magnify" size={22} color={colores.textoSuave} />
    <TextInput
      value={valor}
      onChangeText={onChange}
      placeholder="Buscar cliente, producto o teléfono"
      placeholderTextColor={colores.textoSuave}
      accessibilityLabel="Buscar pedidos"
      returnKeyType="search"
      style={styles.input}
    />
    {valor.length > 0 && (
      <Pressable
        onPress={() => onChange('')}
        accessibilityRole="button"
        accessibilityLabel="Limpiar búsqueda"
        hitSlop={12}>
        <Icon name="close-circle" size={20} color={colores.textoSuave} />
      </Pressable>
    )}
  </View>
);

const styles = StyleSheet.create({
  barra: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.md,
    backgroundColor: colores.superficie,
  },
  input: {
    flex: 1,
    color: colores.texto,
    fontSize: letras.normal,
  },
});
