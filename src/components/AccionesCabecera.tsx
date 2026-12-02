import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../navigation/types';
import { colores, espacios } from '../utils/theme';
import { BotonPerfil } from './BotonPerfil';

// botones de la cabecera de la lista: catalogo y perfil
export const AccionesCabecera = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.fila}>
      <Pressable
        onPress={() => navigation.navigate('Catalogo')}
        accessibilityRole="button"
        accessibilityLabel="Ver catálogo"
        hitSlop={8}
        style={styles.boton}>
        <Icon
          name="storefront-outline"
          size={24}
          color={colores.textoClaro}
        />
      </Pressable>
      <BotonPerfil />
    </View>
  );
};

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.md,
  },
  boton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
