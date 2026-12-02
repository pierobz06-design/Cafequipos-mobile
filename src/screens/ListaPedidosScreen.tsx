import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BarraBusqueda } from '../components/BarraBusqueda';
import { EstadoVacio } from '../components/EstadoVacio';
import { FiltroEstados } from '../components/FiltroEstados';
import { PedidoCard } from '../components/PedidoCard';
import { PressableAnimado } from '../components/PressableAnimado';
import { usePedidos } from '../context/PedidosContext';
import { FiltroEstado, Pedido } from '../models/pedido';
import { ScreenProps } from '../navigation/types';
import { contarPorEstado, filtrarPedidos } from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';

export const ListaPedidosScreen = ({ navigation }: ScreenProps<'Lista'>) => {
  const { pedidos, cargando, refrescando, refrescar } = usePedidos();
  const insets = useSafeAreaInsets();

  // filtros de la lista
  const [filtro, setFiltro] = useState<FiltroEstado>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  const visibles = useMemo(
    () => filtrarPedidos(pedidos, filtro, busqueda),
    [pedidos, filtro, busqueda],
  );
  const conteo = useMemo(() => contarPorEstado(pedidos), [pedidos]);

  const abrirDetalle = useCallback(
    (id: number) => navigation.navigate('Detalle', { id }),
    [navigation],
  );

  const renderPedido = useCallback(
    ({ item }: { item: Pedido }) => (
      <PedidoCard pedido={item} onPress={abrirDetalle} />
    ),
    [abrirDetalle],
  );

  if (cargando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={colores.primario} />
        <Text style={styles.textoCarga}>Cargando pedidos...</Text>
      </View>
    );
  }

  const sinPedidos = pedidos.length === 0;

  return (
    <View style={styles.pantalla}>
      <View style={styles.buscador}>
        <BarraBusqueda valor={busqueda} onChange={setBusqueda} />
      </View>
      <FiltroEstados valor={filtro} conteo={conteo} onChange={setFiltro} />

      {/* lista de pedidos */}
      <FlatList
        data={visibles}
        keyExtractor={pedido => String(pedido.id)}
        renderItem={renderPedido}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.lista,
          { paddingBottom: insets.bottom + 96 },
        ]}
        ListEmptyComponent={
          <EstadoVacio
            titulo={sinPedidos ? 'Aún no hay pedidos' : 'Sin resultados'}
            mensaje={
              sinPedidos
                ? 'Registra el primero con el botón Nuevo pedido.'
                : 'Prueba con otro texto o cambia el filtro.'
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={refrescar}
            colors={[colores.primario]}
            tintColor={colores.primario}
          />
        }
      />

      <PressableAnimado
        onPress={() => navigation.navigate('Crear')}
        style={[styles.flotante, { bottom: insets.bottom + espacios.lg }]}>
        <Icon name="plus" size={24} color={colores.primarioOscuro} />
        <Text style={styles.textoFlotante}>Nuevo pedido</Text>
      </PressableAnimado>
    </View>
  );
};

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacios.md,
    backgroundColor: colores.fondo,
  },
  textoCarga: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  buscador: {
    padding: espacios.lg,
    paddingBottom: espacios.md,
  },
  lista: {
    flexGrow: 1,
    gap: espacios.md,
    padding: espacios.lg,
  },
  flotante: {
    position: 'absolute',
    right: espacios.lg,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
    paddingHorizontal: espacios.lg,
    borderRadius: radios.total,
    backgroundColor: colores.acento,
    ...sombra,
  },
  textoFlotante: {
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.primarioOscuro,
  },
});
