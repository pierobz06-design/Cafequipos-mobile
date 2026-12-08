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
import { Comprobante } from '../components/Comprobante';
import { FotoProducto } from '../components/FotoProducto';
import { LineaEstado } from '../components/LineaEstado';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { SelectorOpciones } from '../components/SelectorOpciones';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { useCatalogo } from '../hooks/useCatalogo';
import { EdicionPedido, Pedido } from '../models/pedido';
import { ScreenProps } from '../navigation/types';
import { buscarOpcion, ESTADOS, PRIORIDADES, TIPOS } from '../utils/constants';
import {
  calcularTotal,
  formatearFecha,
  formatearId,
  formatearPrecio,
  obtenerCambios,
} from '../utils/pedidos';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import {
  DESCRIPCION_MAX,
  soloDigitos,
  soloMonto,
  validarCantidad,
  validarDescripcion,
  validarPrecio,
} from '../utils/validaciones';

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

type ErroresEdicion = Partial<
  Record<'descripcion' | 'cantidad' | 'precio', string>
>;

const edicionDe = (pedido: Pedido): EdicionPedido => ({
  estado: pedido.estado,
  prioridad: pedido.prioridad,
  descripcion: pedido.descripcion,
  cantidad: String(pedido.cantidad),
  precio: String(pedido.precio),
});

const DetalleContenido = ({ pedido, onSalir }: ContenidoProps) => {
  const { actualizarPedido, eliminarPedido } = usePedidos();
  const { mostrarToast } = useToast();
  const { productos } = useCatalogo();

  // foto de la cabecera: la del producto en el catalogo o la de su categoria
  const foto = productos.find(p => p.nombre === pedido.producto)?.imagen;

  // estados del formulario
  const [edicion, setEdicion] = useState<EdicionPedido>(() =>
    edicionDe(pedido),
  );
  const [errores, setErrores] = useState<ErroresEdicion>({});
  const [guardando, setGuardando] = useState(false);

  const cambios = obtenerCambios(pedido, edicion);
  const hayCambios = Object.keys(cambios).length > 0;
  const cancelado = edicion.estado === 'CANCELADO';

  const cambiar = (campo: Partial<EdicionPedido>) => {
    setEdicion(actual => ({ ...actual, ...campo }));
    setErrores(actual => {
      const siguiente = { ...actual };
      (Object.keys(campo) as (keyof ErroresEdicion)[]).forEach(clave => {
        delete siguiente[clave];
      });
      return siguiente;
    });
  };

  // guardar cambios
  const guardar = async () => {
    const nuevos: ErroresEdicion = {
      descripcion: validarDescripcion(edicion.descripcion),
      cantidad: validarCantidad(edicion.cantidad),
      precio: validarPrecio(edicion.precio),
    };
    const conError = Object.fromEntries(
      Object.entries(nuevos).filter(([, valor]) => valor),
    ) as ErroresEdicion;
    setErrores(conError);
    if (Object.keys(conError).length > 0) {
      mostrarToast('Revisa los campos marcados', 'error');
      return;
    }
    setGuardando(true);
    try {
      await actualizarPedido(pedido.id, cambios);
      mostrarToast('Pedido actualizado');
    } catch {
      mostrarToast('No se pudo actualizar el pedido', 'error');
    } finally {
      setGuardando(false);
    }
  };

  // eliminar con confirmacion
  const confirmarEliminar = () => {
    Alert.alert(
      'Eliminar pedido',
      `¿Seguro que quieres eliminar el pedido ${formatearId(
        pedido.numero,
      )} de ${pedido.clienteNombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarPedido(pedido.id);
              mostrarToast('Pedido eliminado');
              onSalir();
            } catch {
              mostrarToast('No se pudo eliminar el pedido', 'error');
            }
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
          <FotoProducto uri={foto} tipo={pedido.tipo} tamano={64} />
          <View style={styles.titulos}>
            <Text style={styles.producto}>{pedido.producto}</Text>
            <Text style={styles.meta}>
              {`${formatearId(pedido.numero)} · ${
                buscarOpcion(TIPOS, pedido.tipo).etiqueta
              }`}
            </Text>
          </View>
        </View>
        <View style={styles.chips}>
          <Chip opcion={buscarOpcion(ESTADOS, pedido.estado)} />
          <Chip opcion={buscarOpcion(PRIORIDADES, pedido.prioridad)} />
        </View>
        <View style={styles.importe}>
          <Text style={styles.textoImporte}>
            {`${pedido.cantidad} × ${formatearPrecio(pedido.precio)}`}
          </Text>
          <Text style={styles.total}>
            {formatearPrecio(calcularTotal(pedido))}
          </Text>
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
        <View style={styles.dato}>
          <Icon
            name={
              pedido.sincronizado ? 'cloud-check-outline' : 'cloud-upload-outline'
            }
            size={20}
            color={pedido.sincronizado ? colores.exito : colores.aviso}
          />
          <Text style={styles.textoDato}>
            {pedido.sincronizado
              ? 'Guardado en la nube'
              : 'Guardado en el celular, falta sincronizar'}
          </Text>
        </View>
      </View>

      <Comprobante pedido={pedido} />

      {/* editar pedido */}
      <View style={styles.card}>
        <Text style={styles.seccion}>Actualizar pedido</Text>
        {!cancelado && (
          <LineaEstado
            valor={edicion.estado}
            onChange={estado => cambiar({ estado })}
          />
        )}
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: cancelado }}
          onPress={() =>
            cambiar({
              estado: cancelado
                ? pedido.estado === 'CANCELADO'
                  ? 'PENDIENTE'
                  : pedido.estado
                : 'CANCELADO',
            })
          }
          style={[styles.cancelar, cancelado && styles.cancelarActivo]}>
          <Icon
            name={cancelado ? 'restore' : 'close-circle-outline'}
            size={20}
            color={colores.error}
          />
          <Text style={styles.textoCancelar}>
            {cancelado ? 'Pedido cancelado · tocar para reactivar' : 'Marcar como cancelado'}
          </Text>
        </Pressable>
        <SelectorOpciones
          etiqueta="Prioridad"
          opciones={PRIORIDADES}
          valor={edicion.prioridad}
          onChange={prioridad => cambiar({ prioridad })}
        />
        <View style={styles.fila}>
          <View style={styles.columnaCorta}>
            <Campo
              etiqueta="Cantidad"
              value={edicion.cantidad}
              onChangeText={texto => cambiar({ cantidad: soloDigitos(texto) })}
              error={errores.cantidad}
              keyboardType="number-pad"
              maxLength={2}
            />
          </View>
          <View style={styles.columna}>
            <Campo
              etiqueta="Precio unitario (US$)"
              value={edicion.precio}
              onChangeText={texto => cambiar({ precio: soloMonto(texto) })}
              error={errores.precio}
              keyboardType="decimal-pad"
              maxLength={9}
            />
          </View>
        </View>
        <Campo
          etiqueta="Descripción"
          value={edicion.descripcion}
          onChangeText={descripcion => cambiar({ descripcion })}
          error={errores.descripcion}
          maxLength={DESCRIPCION_MAX}
          multiline
        />
        <Boton
          titulo={guardando ? 'Guardando...' : 'Guardar cambios'}
          icono="content-save-outline"
          onPress={guardar}
          deshabilitado={!hayCambios}
          cargando={guardando}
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
  importe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: espacios.md,
    borderRadius: radios.md,
    backgroundColor: colores.superficieSuave,
  },
  textoImporte: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  total: {
    fontSize: letras.titulo,
    fontWeight: '800',
    color: colores.primario,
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
  cancelar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.sm,
    paddingHorizontal: espacios.md,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.md,
  },
  cancelarActivo: {
    borderColor: colores.error,
    backgroundColor: colores.errorFondo,
  },
  textoCancelar: {
    flex: 1,
    fontSize: letras.normal,
    fontWeight: '600',
    color: colores.error,
  },
  fila: {
    flexDirection: 'row',
    gap: espacios.md,
  },
  columnaCorta: {
    width: 110,
  },
  columna: {
    flex: 1,
  },
});
