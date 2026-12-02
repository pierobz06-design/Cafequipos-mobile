import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Boton } from '../components/Boton';
import { Chip } from '../components/Chip';
import { useAuth } from '../context/AuthContext';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { buscarOpcion, CARGOS, ESTADOS } from '../utils/constants';
import { contarPorEstado, formatearDia } from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { obtenerIniciales } from '../utils/usuarios';

interface DatoProps {
  icono: string;
  etiqueta: string;
  valor: string;
}

// fila con un dato de la cuenta
const Dato = ({ icono, etiqueta, valor }: DatoProps) => (
  <View style={styles.dato}>
    <Icon name={icono} size={22} color={colores.secundario} />
    <View style={styles.textosDato}>
      <Text style={styles.etiquetaDato}>{etiqueta}</Text>
      <Text style={styles.valorDato}>{valor}</Text>
    </View>
  </View>
);

export const PerfilScreen = () => {
  const { usuario, cerrarSesion } = useAuth();
  const { pedidos, pendientes } = usePedidos();
  const { mostrarToast } = useToast();
  const insets = useSafeAreaInsets();
  const conteo = useMemo(() => contarPorEstado(pedidos), [pedidos]);

  if (!usuario) {
    return null;
  }

  // cerrar sesion con confirmacion
  const confirmarSalida = () => {
    const mensaje =
      pendientes > 0
        ? `Tienes ${pendientes} pedido(s) sin sincronizar. Quedan guardados en este celular y se subirán cuando vuelvas a entrar con internet.`
        : '¿Seguro que quieres cerrar tu sesión?';
    Alert.alert('Cerrar sesión', mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            await cerrarSesion();
            mostrarToast('Sesión cerrada');
          } catch {
            mostrarToast('No se pudo cerrar la sesión', 'error');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.contenido,
        { paddingBottom: insets.bottom + espacios.xl },
      ]}>
      {/* datos principales */}
      <View style={[styles.card, styles.cabecera]}>
        <View style={styles.avatar}>
          <Text style={styles.iniciales}>
            {obtenerIniciales(usuario.nombre)}
          </Text>
        </View>
        <Text style={styles.nombre}>{usuario.nombre}</Text>
        <Text style={styles.usuario}>{`@${usuario.usuario}`}</Text>
        <Chip opcion={buscarOpcion(CARGOS, usuario.cargo)} />
      </View>

      <View style={styles.card}>
        <Text style={styles.seccion}>Datos de la cuenta</Text>
        <Dato
          icono="account-outline"
          etiqueta="Usuario"
          valor={usuario.usuario}
        />
        <Dato icono="email-outline" etiqueta="Correo" valor={usuario.correo} />
        <Dato
          icono="phone-outline"
          etiqueta="Teléfono"
          valor={usuario.telefono}
        />
        <Dato
          icono="calendar-check-outline"
          etiqueta="Cuenta creada"
          valor={formatearDia(usuario.fechaRegistro)}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.seccion}>Mis pedidos</Text>
        <View style={styles.resumen}>
          {ESTADOS.map(estado => (
            <View
              key={estado.valor}
              style={[styles.cuadro, { backgroundColor: estado.fondo }]}>
              <Text style={[styles.numero, { color: estado.color }]}>
                {conteo[estado.valor]}
              </Text>
              <Text style={styles.etiquetaCuadro}>{estado.etiqueta}</Text>
            </View>
          ))}
        </View>
      </View>

      <Boton
        titulo="Cerrar sesión"
        icono="logout"
        variante="peligro"
        onPress={confirmarSalida}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  contenido: {
    gap: espacios.lg,
    padding: espacios.lg,
  },
  card: {
    gap: espacios.lg,
    padding: espacios.lg,
    borderRadius: radios.lg,
    backgroundColor: colores.superficie,
    ...sombra,
  },
  cabecera: {
    alignItems: 'center',
    gap: espacios.sm,
  },
  avatar: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radios.total,
    backgroundColor: colores.acento,
  },
  iniciales: {
    fontSize: letras.grande,
    fontWeight: '800',
    color: colores.primarioOscuro,
  },
  nombre: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
    textAlign: 'center',
  },
  usuario: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  seccion: {
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.texto,
  },
  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.md,
  },
  textosDato: {
    flex: 1,
  },
  etiquetaDato: {
    fontSize: letras.pequena,
    color: colores.textoSuave,
  },
  valorDato: {
    fontSize: letras.media,
    color: colores.texto,
  },
  resumen: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacios.sm,
  },
  cuadro: {
    flexGrow: 1,
    flexBasis: '45%',
    alignItems: 'center',
    gap: espacios.xs,
    paddingVertical: espacios.md,
    paddingHorizontal: espacios.xs,
    borderRadius: radios.md,
  },
  numero: {
    fontSize: letras.grande,
    fontWeight: '800',
  },
  etiquetaCuadro: {
    fontSize: letras.pequena,
    color: colores.texto,
    textAlign: 'center',
  },
});
