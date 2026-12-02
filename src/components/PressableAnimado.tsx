import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

// boton con efecto al presionar
export const PressableAnimado = ({ style, ...props }: Props) => {
  const escala = useRef(new Animated.Value(1)).current;

  const animar = (valor: number) => {
    Animated.spring(escala, {
      toValue: valor,
      speed: 40,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPressIn={() => animar(0.97)}
      onPressOut={() => animar(1)}
      style={[style, { transform: [{ scale: escala }] }]}
      {...props}
    />
  );
};
