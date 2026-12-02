import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PedidosProvider } from './src/context/PedidosContext';
import { ToastProvider } from './src/context/ToastContext';
import { AppNavigator } from './src/navigation/AppNavigator';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <AuthProvider>
        <PedidosProvider>
          <ToastProvider>
            <AppNavigator />
          </ToastProvider>
        </PedidosProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
