import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';

type TipoToast = 'exito' | 'error';

interface Toast {
  mensaje: string;
  tipo: TipoToast;
}

interface ToastContextValue {
  mostrarToast: (mensaje: string, tipo?: TipoToast) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<Toast | null>(null);
  const animacion = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const mostrarToast = useCallback(
    (mensaje: string, tipo: TipoToast = 'exito') => {
      setToast({ mensaje, tipo });
    },
    [],
  );

  // mostrar y ocultar toast
  useEffect(() => {
    if (!toast) {
      return;
    }
    Animated.timing(animacion, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    const temporizador = setTimeout(() => {
      Animated.timing(animacion, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setToast(null));
    }, 2500);

    return () => clearTimeout(temporizador);
  }, [toast, animacion]);

  const value = useMemo(() => ({ mostrarToast }), [mostrarToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Animated.View
          accessibilityLiveRegion="polite"
          pointerEvents="none"
          style={[
            styles.toast,
            toast.tipo === 'error' && styles.toastError,
            {
              bottom: insets.bottom + espacios.xl,
              opacity: animacion,
              transform: [
                {
                  translateY: animacion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}>
          <Icon
            name={toast.tipo === 'error' ? 'alert-circle' : 'check-circle'}
            size={20}
            color={colores.textoClaro}
          />
          <Text style={styles.texto}>{toast.mensaje}</Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error('useToast debe usarse dentro de ToastProvider');
  }
  return contexto;
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: espacios.lg,
    right: espacios.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
    padding: espacios.md,
    borderRadius: radios.md,
    backgroundColor: colores.exito,
    ...sombra,
  },
  toastError: {
    backgroundColor: colores.error,
  },
  texto: {
    flex: 1,
    color: colores.textoClaro,
    fontSize: letras.normal,
    fontWeight: '600',
  },
});
