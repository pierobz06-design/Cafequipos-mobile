import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { Chip } from '../components/Chip';
import { IconoTipo } from '../components/IconoTipo';
import { LineaEstado } from '../components/LineaEstado';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { SelectorOpciones } from '../components/SelectorOpciones';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { CambiosPedido, Pedido } from '../models/pedido';
import { ScreenProps } from '../navigation/types';
import { buscarOpcion, ESTADOS, PRIORIDADES, TIPOS } from '../utils/constants';
import { formatearFecha, formatearId, obtenerCambios } from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { DESCRIPCION_MAX, validarDescripcion } from '../utils/validaciones';

export const DetallePedidoScreen = ({
  navigation,
  route,
}: ScreenProps<'Detalle'>) => {
  const { pedidos } = usePedidos();
  const pedido = pedidos.find(item => item.id === route.params.id);

  // el pedido ya fue eliminado
  if (!pedido) {
    return null;
  }
  return <DetalleContenido pedido={pedido} onSalir={navigation.goBack} />;
};

interface ContenidoProps {
  pedido: Pedido;
  onSalir: () => void;
}

const DetalleContenido = ({ pedido, onSalir }: ContenidoProps) => {
  const { actualizarPedido, eliminarPedido } = usePedidos();
  const { mostrarToast } = useToast();

  // estados del formulario
  const [edicion, setEdicion] = useState<Required<CambiosPedido>>({
    estado: pedido.estado,
    prioridad: pedido.prioridad,
    descripcion: pedido.descripcion,
  });
  const [errorDescripcion, setErrorDescripcion] = useState<string>();

  const cambios = obtenerCambios(pedido, edicion);
  const hayCambios = Object.keys(cambios).length > 0;

  const cambiar = (campo: Partial<CambiosPedido>) => {
    setEdicion(actual => ({ ...actual, ...campo }));
  };

  // guardar cambios
  const guardar = () => {
    const error = validarDescripcion(edicion.descripcion);
    setErrorDescripcion(error);
    if (error) {
      mostrarToast('Revisa los campos marcados', 'error');
      return;
    }
    actualizarPedido(pedido.id, cambios);
    mostrarToast('Pedido actualizado');
  };

  // eliminar con confirmacion
  const confirmarEliminar = () => {
    Alert.alert(
      'Eliminar pedido',
      `¿Seguro que quieres eliminar el pedido ${formatearId(pedido.id)} de ${
        pedido.clienteNombre
      }?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            eliminarPedido(pedido.id);
            mostrarToast('Pedido eliminado');
            onSalir();
          },
        },
      ],
    );
  };

  return (
    <PantallaFormulario>
      {/* datos del pedido */}
      <View style={styles.card}>
        <View style={styles.cabecera}>
          <IconoTipo opcion={buscarOpcion(TIPOS, pedido.tipo)} />
          <View style={styles.titulos}>
            <Text style={styles.producto}>{pedido.producto}</Text>
            <Text style={styles.meta}>
              {`${formatearId(pedido.id)} · ${
                buscarOpcion(TIPOS, pedido.tipo).etiqueta
              }`}
            </Text>
          </View>
        </View>
        <View style={styles.chips}>
          <Chip opcion={buscarOpcion(ESTADOS, pedido.estado)} />
          <Chip opcion={buscarOpcion(PRIORIDADES, pedido.prioridad)} />
        </View>
        <View style={styles.dato}>
          <Icon name="account" size={20} color={colores.secundario} />
          <Text style={styles.textoDato}>{pedido.clienteNombre}</Text>
        </View>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Llamar a ${pedido.telefono}`}
          onPress={() => Linking.openURL(`tel:${pedido.telefono}`)}
          style={styles.dato}>
          <Icon name="phone" size={20} color={colores.secundario} />
          <Text style={[styles.textoDato, styles.enlace]}>
            {pedido.telefono}
          </Text>
        </Pressable>
        <View style={styles.dato}>
          <Icon name="calendar-clock" size={20} color={colores.secundario} />
          <Text style={styles.textoDato}>
            {formatearFecha(pedido.fechaRegistro)}
          </Text>
        </View>
      </View>

      {/* editar pedido */}
      <View style={styles.card}>
        <Text style={styles.seccion}>Actualizar pedido</Text>
        <LineaEstado
          valor={edicion.estado}
          onChange={estado => cambiar({ estado })}
        />
        <SelectorOpciones
          etiqueta="Prioridad"
          opciones={PRIORIDADES}
          valor={edicion.prioridad}
          onChange={prioridad => cambiar({ prioridad })}
        />
        <Campo
          etiqueta="Descripción"
          value={edicion.descripcion}
          onChangeText={descripcion => {
            cambiar({ descripcion });
            setErrorDescripcion(undefined);
          }}
          error={errorDescripcion}
          maxLength={DESCRIPCION_MAX}
          multiline
        />
        <Boton
          titulo="Guardar cambios"
          icono="content-save-outline"
          onPress={guardar}
          deshabilitado={!hayCambios}
        />
      </View>

      <Boton
        titulo="Eliminar pedido"
        icono="delete-outline"
        variante="peligro"
        onPress={confirmarEliminar}
      />
    </PantallaFormulario>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: espacios.lg,
    padding: espacios.lg,
    borderRadius: radios.lg,
    backgroundColor: colores.superficie,
    ...sombra,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.md,
  },
  titulos: {
    flex: 1,
  },
  producto: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
  },
  meta: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacios.sm,
  },
  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
  },
  textoDato: {
    flex: 1,
    fontSize: letras.media,
    color: colores.texto,
  },
  enlace: {
    color: colores.info,
    textDecorationLine: 'underline',
  },
  seccion: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
  },
});
