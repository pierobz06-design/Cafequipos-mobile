import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraBusqueda } from '../components/BarraBusqueda';
import { Boton } from '../components/Boton';
import { EstadoVacio } from '../components/EstadoVacio';
import { PressableAnimado } from '../components/PressableAnimado';
import { ProductoCard } from '../components/ProductoCard';
import { useCatalogo } from '../hooks/useCatalogo';
import { TipoEquipo } from '../models/pedido';
import { Producto } from '../models/producto';
import { TIPOS } from '../utils/constants';
import { colores, espacios, letras, radios } from '../utils/theme';

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// productos que ofrece Cafequipos, se traen con GET de la API REST
export const CatalogoScreen = () => {
  const { productos, cargando, error, recargar } = useCatalogo();
  const insets = useSafeAreaInsets();
  const [tipo, setTipo] = useState<TipoEquipo | 'TODOS'>('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda);
    return productos.filter(
      producto =>
        (tipo === 'TODOS' || producto.tipo === tipo) &&
        normalizar(`${producto.nombre} ${producto.marca}`).includes(texto),
    );
  }, [productos, tipo, busqueda]);

  const alRefrescar = useCallback(async () => {
    setRefrescando(true);
    await recargar();
    setRefrescando(false);
  }, [recargar]);

  const renderProducto = useCallback(
    ({ item }: { item: Producto }) => <ProductoCard producto={item} />,
    [],
  );

  if (cargando && !refrescando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colores.primario} />
        <Text style={styles.textoCarga}>Cargando catálogo...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centro}>
        <EstadoVacio
          icono="cloud-alert-outline"
          titulo="No se pudo cargar el catálogo"
          mensaje={error}>
          <Boton titulo="Reintentar" icono="refresh" onPress={recargar} />
        </EstadoVacio>
      </View>
    );
  }

  const filtros = [
    { valor: 'TODOS' as const, etiqueta: 'Todos' },
    ...TIPOS.map(({ valor, etiqueta }) => ({ valor, etiqueta })),
  ];

  return (
    <View style={styles.pantalla}>
      <View style={styles.buscador}>
        <BarraBusqueda
          valor={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar producto o marca"
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollFiltros}
        contentContainerStyle={styles.filtros}>
        {filtros.map(filtro => {
          const activo = filtro.valor === tipo;
          return (
            <PressableAnimado
              key={filtro.valor}
              onPress={() => setTipo(filtro.valor)}
              accessibilityState={{ selected: activo }}
              style={[styles.filtro, activo && styles.filtroActivo]}>
              <Text style={[styles.textoFiltro, activo && styles.textoActivo]}>
                {filtro.etiqueta}
              </Text>
            </PressableAnimado>
          );
        })}
      </ScrollView>
      <FlatList
        data={visibles}
        keyExtractor={producto => producto.id}
        renderItem={renderProducto}
        contentContainerStyle={[
          styles.lista,
          { paddingBottom: insets.bottom + espacios.xl },
        ]}
        ListEmptyComponent={
          <EstadoVacio
            icono="package-variant"
            titulo={
              productos.length === 0 ? 'Catálogo vacío' : 'Sin resultados'
            }
            mensaje={
              productos.length === 0
                ? 'Todavía no hay productos registrados.'
                : 'Prueba con otro texto o cambia el filtro.'
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={alRefrescar}
            colors={[colores.primario]}
            tintColor={colores.primario}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  centro: {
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
  scrollFiltros: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filtros: {
    gap: espacios.sm,
    paddingHorizontal: espacios.lg,
  },
  filtro: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.total,
    backgroundColor: colores.superficie,
  },
  filtroActivo: {
    backgroundColor: colores.primario,
    borderColor: colores.primario,
  },
  textoFiltro: {
    fontSize: letras.normal,
    color: colores.texto,
  },
  textoActivo: {
    color: colores.textoClaro,
    fontWeight: '700',
  },
  lista: {
    flexGrow: 1,
    gap: espacios.md,
    padding: espacios.lg,
  },
});
