import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BotonPerfil } from '../components/BotonPerfil';
import { useAuth } from '../context/AuthContext';
import { BienvenidaScreen } from '../screens/BienvenidaScreen';
import { CrearPedidoScreen } from '../screens/CrearPedidoScreen';
import { DetallePedidoScreen } from '../screens/DetallePedidoScreen';
import { ListaPedidosScreen } from '../screens/ListaPedidosScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { RegistroScreen } from '../screens/RegistroScreen';
import { colores } from '../utils/theme';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const renderBotonPerfil = () => <BotonPerfil />;

// rutas de la app, cambian segun haya sesion o no
export const AppNavigator = () => {
  const { usuario } = useAuth();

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
              options={{ title: 'Pedidos', headerRight: renderBotonPerfil }}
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
