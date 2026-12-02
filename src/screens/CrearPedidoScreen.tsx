import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { PressableAnimado } from '../components/PressableAnimado';
import { SelectorOpciones } from '../components/SelectorOpciones';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { ErroresPedido, NuevoPedido } from '../models/pedido';
import { ScreenProps } from '../navigation/types';
import { buscarOpcion, CATALOGO, PRIORIDADES, TIPOS } from '../utils/constants';
import { colores, espacios, letras, radios } from '../utils/theme';
import {
  DESCRIPCION_MAX,
  soloDigitos,
  tieneErrores,
  validarPedido,
} from '../utils/validaciones';

const FORMULARIO_INICIAL: NuevoPedido = {
  clienteNombre: '',
  telefono: '',
  producto: '',
  tipo: 'CAFETERA',
  prioridad: 'MEDIA',
  descripcion: '',
};

export const CrearPedidoScreen = ({ navigation }: ScreenProps<'Crear'>) => {
  const { agregarPedido } = usePedidos();
  const { mostrarToast } = useToast();

  // estados del formulario
  const [form, setForm] = useState<NuevoPedido>(FORMULARIO_INICIAL);
  const [errores, setErrores] = useState<ErroresPedido>({});

  const cambiar = <K extends keyof NuevoPedido>(
    campo: K,
    valor: NuevoPedido[K],
  ) => {
    setForm(actual => ({ ...actual, [campo]: valor }));
    setErrores(actual => ({ ...actual, [campo]: undefined }));
  };

  // guardar pedido
  const guardar = () => {
    const nuevosErrores = validarPedido(form);
    setErrores(nuevosErrores);
    if (tieneErrores(nuevosErrores)) {
      mostrarToast('Revisa los campos marcados', 'error');
      return;
    }
    agregarPedido(form);
    mostrarToast('Pedido registrado');
    navigation.goBack();
  };

  return (
    <PantallaFormulario>
      <Campo
        etiqueta="Cliente"
        placeholder="Nombre del cliente o negocio"
        value={form.clienteNombre}
        onChangeText={texto => cambiar('clienteNombre', texto)}
        error={errores.clienteNombre}
        autoCapitalize="words"
      />
      <Campo
        etiqueta="Teléfono"
        placeholder="9 dígitos"
        value={form.telefono}
        onChangeText={texto => cambiar('telefono', soloDigitos(texto))}
        error={errores.telefono}
        keyboardType="phone-pad"
        maxLength={9}
      />
      <SelectorOpciones
        etiqueta="Tipo de equipo"
        opciones={TIPOS}
        valor={form.tipo}
        onChange={tipo => cambiar('tipo', tipo)}
      />
      <Campo
        etiqueta="Producto"
        placeholder="Escribe o elige una sugerencia"
        value={form.producto}
        onChangeText={texto => cambiar('producto', texto)}
        error={errores.producto}
      />

      {/* sugerencias del catalogo */}
      <Text style={styles.tituloSugerencias}>
        {`${buscarOpcion(TIPOS, form.tipo).etiqueta}s del catálogo`}
      </Text>
      <View style={styles.sugerencias}>
        {CATALOGO[form.tipo].map(producto => (
          <PressableAnimado
            key={producto}
            onPress={() => cambiar('producto', producto)}
            style={styles.sugerencia}>
            <Text style={styles.textoSugerencia}>{producto}</Text>
          </PressableAnimado>
        ))}
      </View>

      <SelectorOpciones
        etiqueta="Prioridad"
        opciones={PRIORIDADES}
        valor={form.prioridad}
        onChange={prioridad => cambiar('prioridad', prioridad)}
      />
      <Campo
        etiqueta="Descripción"
        placeholder="Detalles del pedido"
        value={form.descripcion}
        onChangeText={texto => cambiar('descripcion', texto)}
        error={errores.descripcion}
        maxLength={DESCRIPCION_MAX}
        multiline
      />
      <Boton
        titulo="Registrar pedido"
        icono="content-save-outline"
        onPress={guardar}
      />
    </PantallaFormulario>
  );
};

const styles = StyleSheet.create({
  tituloSugerencias: {
    marginBottom: -espacios.sm,
    fontSize: letras.pequena,
    color: colores.textoSuave,
  },
  sugerencias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacios.sm,
  },
  sugerencia: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: espacios.md,
    borderRadius: radios.total,
    backgroundColor: colores.superficieSuave,
  },
  textoSugerencia: {
    fontSize: letras.pequena,
    color: colores.primario,
    fontWeight: '600',
  },
});
