import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras, radios } from '../utils/theme';
import { MensajeError } from './MensajeError';

interface Props extends TextInputProps {
  etiqueta: string;
  error?: string;
  esClave?: boolean;
}

// input con etiqueta y error
export const Campo = ({
  etiqueta,
  error,
  multiline,
  esClave = false,
  ...props
}: Props) => {
  const [enFoco, setEnFoco] = useState(false);
  const [claveVisible, setClaveVisible] = useState(false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor={colores.textoSuave}
          multiline={multiline}
          secureTextEntry={esClave && !claveVisible}
          onFocus={() => setEnFoco(true)}
          onBlur={() => setEnFoco(false)}
          style={[
            styles.input,
            multiline && styles.multilinea,
            esClave && styles.conIcono,
            enFoco && styles.enFoco,
            !!error && styles.conError,
          ]}
          {...props}
        />
        {/* mostrar u ocultar contraseña */}
        {esClave && (
          <Pressable
            onPress={() => setClaveVisible(actual => !actual)}
            accessibilityRole="button"
            accessibilityLabel={
              claveVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            style={styles.ojo}>
            <Icon
              name={claveVisible ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colores.textoSuave}
            />
          </Pressable>
        )}
      </View>
      <MensajeError mensaje={error} />
    </View>
  );
};

const styles = StyleSheet.create({
  contenedor: {
    gap: espacios.xs,
  },
  etiqueta: {
    fontSize: letras.normal,
    fontWeight: '600',
    color: colores.texto,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.md,
    backgroundColor: colores.superficie,
    color: colores.texto,
    fontSize: letras.media,
  },
  multilinea: {
    minHeight: 96,
    paddingTop: espacios.md,
    textAlignVertical: 'top',
  },
  conIcono: {
    paddingRight: 48,
  },
  enFoco: {
    borderWidth: 2,
    borderColor: colores.secundario,
  },
  conError: {
    borderWidth: 2,
    borderColor: colores.error,
  },
  ojo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
