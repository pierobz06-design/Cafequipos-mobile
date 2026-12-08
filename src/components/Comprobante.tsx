import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import {
  CameraOptions,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { Pedido } from '../models/pedido';
import { colores, espacios, letras, radios, sombra } from '../utils/theme';
import { Boton } from './Boton';

// foto chica para que suba rapido aunque la señal sea mala
const OPCIONES: CameraOptions = {
  mediaType: 'photo',
  maxWidth: 1280,
  maxHeight: 1280,
  quality: 0.7,
  saveToPhotos: false,
};

interface Props {
  pedido: Pedido;
}

// foto del producto o del comprobante de pago del pedido
export const Comprobante = ({ pedido }: Props) => {
  const { adjuntarComprobante } = usePedidos();
  const { mostrarToast } = useToast();
  const [cargandoImagen, setCargandoImagen] = useState(false);

  // la foto del celular manda hasta que se sube
  const fuente = pedido.comprobanteLocal || pedido.comprobanteUrl;
  const pendiente = pedido.comprobanteLocal !== '';

  const guardar = async (respuesta: ImagePickerResponse) => {
    if (respuesta.didCancel) {
      return;
    }
    const uri = respuesta.assets?.[0]?.uri;
    if (respuesta.errorCode || !uri) {
      mostrarToast('No se pudo obtener la foto', 'error');
      return;
    }
    try {
      await adjuntarComprobante(pedido.id, uri);
      mostrarToast('Foto guardada');
    } catch {
      mostrarToast('No se pudo guardar la foto', 'error');
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.seccion}>Comprobante o foto</Text>

      {fuente ? (
        <View>
          <Image
            source={{ uri: fuente }}
            style={styles.imagen}
            resizeMode="cover"
            accessibilityLabel="Foto adjunta al pedido"
            onLoadStart={() => setCargandoImagen(true)}
            onLoadEnd={() => setCargandoImagen(false)}
          />
          {cargandoImagen && (
            <ActivityIndicator style={styles.loader} color={colores.acento} />
          )}
          <View style={styles.estado}>
            <Icon
              name={pendiente ? 'cloud-upload-outline' : 'cloud-check-outline'}
              size={18}
              color={pendiente ? colores.aviso : colores.exito}
            />
            <Text style={styles.textoEstado}>
              {pendiente
                ? 'En el celular, se sube al sincronizar'
                : 'Guardada en Firebase Storage'}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.vacio}>
          <Icon name="image-outline" size={36} color={colores.textoSuave} />
          <Text style={styles.textoVacio}>
            Adjunta la foto del producto o del comprobante de pago
          </Text>
        </View>
      )}

      <View style={styles.botones}>
        <View style={styles.boton}>
          <Boton
            titulo="Cámara"
            icono="camera-outline"
            variante="acento"
            onPress={() => launchCamera(OPCIONES).then(guardar)}
          />
        </View>
        <View style={styles.boton}>
          <Boton
            titulo="Galería"
            icono="image-multiple-outline"
            variante="acento"
            onPress={() => launchImageLibrary(OPCIONES).then(guardar)}
          />
        </View>
      </View>
    </View>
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
  seccion: {
    fontSize: letras.titulo,
    fontWeight: '700',
    color: colores.texto,
  },
  imagen: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radios.md,
    backgroundColor: colores.superficieSuave,
  },
  loader: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
  },
  estado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.xs,
    marginTop: espacios.sm,
  },
  textoEstado: {
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  vacio: {
    alignItems: 'center',
    gap: espacios.sm,
    padding: espacios.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colores.borde,
    borderRadius: radios.md,
  },
  textoVacio: {
    textAlign: 'center',
    fontSize: letras.normal,
    color: colores.textoSuave,
  },
  botones: {
    flexDirection: 'row',
    gap: espacios.md,
  },
  boton: {
    flex: 1,
  },
});
