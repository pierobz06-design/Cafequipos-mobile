import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AccionesCabecera } from '../components/AccionesCabecera';
import { useAuth } from '../context/AuthContext';
import { BienvenidaScreen } from '../screens/BienvenidaScreen';
import { CatalogoScreen } from '../screens/CatalogoScreen';
import { CrearPedidoScreen } from '../screens/CrearPedidoScreen';
import { DetallePedidoScreen } from '../screens/DetallePedidoScreen';
import { ListaPedidosScreen } from '../screens/ListaPedidosScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { RegistroScreen } from '../screens/RegistroScreen';
import { colores } from '../utils/theme';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const renderAcciones = () => <AccionesCabecera />;

// rutas de la app, cambian segun haya sesion o no
export const AppNavigator = () => {
  const { usuario, iniciando } = useAuth();

  // revisando si habia una sesion guardada
  if (iniciando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={colores.acento} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colores.primario },
          headerTintColor: colores.textoClaro,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colores.fondo },
          animation: 'slide_from_right',
        }}>
        {usuario ? (
          <>
            <Stack.Screen
              name="Lista"
              component={ListaPedidosScreen}
              options={{ title: 'Pedidos', headerRight: renderAcciones }}
            />
            <Stack.Screen
              name="Crear"
              component={CrearPedidoScreen}
              options={{ title: 'Nuevo pedido' }}
            />
            <Stack.Screen
              name="Detalle"
              component={DetallePedidoScreen}
              options={{ title: 'Detalle del pedido' }}
            />
            <Stack.Screen
              name="Catalogo"
              component={CatalogoScreen}
              options={{ title: 'Catálogo' }}
            />
            <Stack.Screen
              name="Perfil"
              component={PerfilScreen}
              options={{ title: 'Mi perfil' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Bienvenida"
              component={BienvenidaScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ title: 'Iniciar sesión' }}
            />
            <Stack.Screen
              name="Registro"
              component={RegistroScreen}
              options={{ title: 'Crear cuenta' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.primarioOscuro,
  },
});
