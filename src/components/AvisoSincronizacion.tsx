import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras, radios } from '../utils/theme';

interface Props {
  conectado: boolean;
  sincronizando: boolean;
  pendientes: number;
}

const textoPendientes = (n: number) =>
  n === 1 ? '1 pedido por sincronizar' : `${n} pedidos por sincronizar`;

// barra que avisa si se trabaja sin internet o hay pedidos por subir
export const AvisoSincronizacion = ({
  conectado,
  sincronizando,
  pendientes,
}: Props) => {
  if (conectado && !sincronizando && pendientes === 0) {
    return null;
  }

  let icono = 'cloud-upload-outline';
  let mensaje = textoPendientes(pendientes);
  if (!conectado) {
    icono = 'wifi-off';
    mensaje =
      pendientes > 0
        ? `Sin internet · ${textoPendientes(pendientes)}`
        : 'Sin internet · trabajando con lo guardado en el celular';
  } else if (sincronizando) {
    mensaje = 'Sincronizando con la nube...';
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.aviso, !conectado && styles.sinConexion]}>
      {sincronizando && conectado ? (
        <ActivityIndicator size="small" color={colores.info} />
      ) : (
        <Icon
          name={icono}
          size={18}
          color={conectado ? colores.info : colores.aviso}
        />
      )}
      <Text style={[styles.texto, !conectado && styles.textoSinConexion]}>
        {mensaje}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
    marginHorizontal: espacios.lg,
    marginBottom: espacios.md,
    paddingHorizontal: espacios.md,
    paddingVertical: espacios.sm,
    borderRadius: radios.md,
    backgroundColor: colores.infoFondo,
  },
  sinConexion: {
    backgroundColor: colores.avisoFondo,
  },
  texto: {
    flex: 1,
    fontSize: letras.pequena,
    fontWeight: '600',
    color: colores.info,
  },
  textoSinConexion: {
    color: colores.aviso,
  },
});
