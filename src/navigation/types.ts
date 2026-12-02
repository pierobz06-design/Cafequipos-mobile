import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Bienvenida: undefined;
  Login: undefined;
  Registro: undefined;
  Lista: undefined;
  Crear: undefined;
  Detalle: { id: number };
  Perfil: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
