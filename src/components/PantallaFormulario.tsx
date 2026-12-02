import React, { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores, espacios } from '../utils/theme';

// contenedor para formularios
export const PantallaFormulario = ({ children }: { children: ReactNode }) => {
  const insets = useSafeAreaInsets();
  const alturaCabecera = useHeaderHeight();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={alturaCabecera}
      style={styles.flex}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.contenido,
          { paddingBottom: insets.bottom + espacios.xl },
        ]}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  contenido: {
    gap: espacios.lg,
    padding: espacios.lg,
  },
});
