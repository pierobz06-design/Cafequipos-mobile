import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { PantallaFormulario } from '../components/PantallaFormulario';
import { PressableAnimado } from '../components/PressableAnimado';
import { SelectorOpciones } from '../components/SelectorOpciones';
import { usePedidos } from '../context/PedidosContext';
import { useToast } from '../context/ToastContext';
import { useCatalogo } from '../hooks/useCatalogo';
import { ErroresPedido, FormularioPedido } from '../models/pedido';
import { Producto } from '../models/producto';
import { ScreenProps } from '../navigation/types';
import { buscarOpcion, PRIORIDADES, TIPOS } from '../utils/constants';
import { calcularTotal, datosDelFormulario, formatearPrecio } from '../utils/pedidos';
import { colores, espacios, letras, radios } from '../utils/theme';
import {
  DESCRIPCION_MAX,
  soloDigitos,
  soloMonto,
  tieneErrores,
  validarPedido,
} from '../utils/validaciones';

const FORMULARIO_INICIAL: FormularioPedido = {
  clienteNombre: '',
  telefono: '',
  producto: '',
  tipo: 'CAFETERA',
  prioridad: 'MEDIA',
  cantidad: '1',
  precio: '',
  descripcion: '',
};

export const CrearPedidoScreen = ({ navigation }: ScreenProps<'Crear'>) => {
  const { agregarPedido } = usePedidos();
  const { mostrarToast } = useToast();
  const catalogo = useCatalogo();

  // estados del formulario
  const [form, setForm] = useState<FormularioPedido>(FORMULARIO_INICIAL);
  const [errores, setErrores] = useState<ErroresPedido>({});
  const [guardando, setGuardando] = useState(false);

  const cambiar = <K extends keyof FormularioPedido>(
    campo: K,
    valor: FormularioPedido[K],
  ) => {
    setForm(actual => ({ ...actual, [campo]: valor }));
    setErrores(actual => ({ ...actual, [campo]: undefined }));
  };

  // al elegir del catalogo se llenan producto, tipo y precio
  const elegirProducto = (producto: Producto) => {
    setForm(actual => ({
      ...actual,
      producto: producto.nombre,
      tipo: producto.tipo,
      precio: String(producto.precio),
    }));
    setErrores(actual => ({
      ...actual,
      producto: undefined,
      precio: undefined,
    }));
  };

  const sugerencias = useMemo(
    () => catalogo.productos.filter(producto => producto.tipo === form.tipo),
    [catalogo.productos, form.tipo],
  );

  const total =
    Number(form.cantidad) > 0 && Number(form.precio) > 0
      ? calcularTotal({
          cantidad: Number(form.cantidad),
          precio: Number(form.precio),
        })
      : 0;

  // guardar pedido en SQLite (se sube a Firebase cuando hay internet)
  const guardar = async () => {
    if (guardando) {
      return;
    }
    const nuevosErrores = validarPedido(form);
    setErrores(nuevosErrores);
    if (tieneErrores(nuevosErrores)) {
      mostrarToast('Revisa los campos marcados', 'error');
      return;
    }
    setGuardando(true);
    try {
      await agregarPedido(datosDelFormulario(form));
      mostrarToast('Pedido registrado');
      navigation.goBack();
    } catch {
      setGuardando(false);
      mostrarToast('No se pudo guardar el pedido. Intenta otra vez', 'error');
    }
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
        placeholder="Escribe o elige del catálogo"
        value={form.producto}
        onChangeText={texto => cambiar('producto', texto)}
        error={errores.producto}
      />

      {/* sugerencias del catalogo (API REST) */}
      <Text style={styles.tituloSugerencias}>
        {`Catálogo · ${buscarOpcion(TIPOS, form.tipo).etiqueta}`}
      </Text>
      {catalogo.cargando ? (
        <ActivityIndicator color={colores.primario} style={styles.carga} />
      ) : catalogo.error ? (
        <Text style={styles.aviso}>
          No se pudo cargar el catálogo. Puedes escribir el producto y su
          precio.
        </Text>
      ) : sugerencias.length === 0 ? (
        <Text style={styles.aviso}>
          No hay productos de este tipo en el catálogo. Escribe el producto y
          su precio.
        </Text>
      ) : (
        <View style={styles.sugerencias}>
          {sugerencias.map(producto => {
            const activo = producto.nombre === form.producto;
            return (
              <PressableAnimado
                key={producto.id}
                onPress={() => elegirProducto(producto)}
                accessibilityState={{ selected: activo }}
                style={[styles.sugerencia, activo && styles.sugerenciaActiva]}>
                <Text
                  style={[
                    styles.textoSugerencia,
                    activo && styles.textoSugerenciaActiva,
                  ]}>
                  {`${producto.nombre} · ${formatearPrecio(producto.precio)}`}
                </Text>
              </PressableAnimado>
            );
          })}
        </View>
      )}

      <View style={styles.fila}>
        <View style={styles.columnaCorta}>
          <Campo
            etiqueta="Cantidad"
            value={form.cantidad}
            onChangeText={texto => cambiar('cantidad', soloDigitos(texto))}
            error={errores.cantidad}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
        <View style={styles.columna}>
          <Campo
            etiqueta="Precio unitario (US$)"
            placeholder="0.00"
            value={form.precio}
            onChangeText={texto => cambiar('precio', soloMonto(texto))}
            error={errores.precio}
            keyboardType="decimal-pad"
            maxLength={9}
          />
        </View>
      </View>
      {total > 0 && (
        <Text style={styles.total}>{`Total: ${formatearPrecio(total)}`}</Text>
      )}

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
        titulo={guardando ? 'Guardando...' : 'Registrar pedido'}
        icono="content-save-outline"
        onPress={guardar}
        cargando={guardando}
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
  carga: {
    alignSelf: 'flex-start',
  },
  aviso: {
    fontSize: letras.pequena,
    color: colores.aviso,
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
    borderWidth: 1,
    borderColor: colores.superficieSuave,
    borderRadius: radios.total,
    backgroundColor: colores.superficieSuave,
  },
  sugerenciaActiva: {
    borderColor: colores.primario,
  },
  textoSugerencia: {
    fontSize: letras.pequena,
    color: colores.primario,
    fontWeight: '600',
  },
  textoSugerenciaActiva: {
    fontWeight: '800',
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
  total: {
    marginTop: -espacios.sm,
    alignSelf: 'flex-end',
    fontSize: letras.media,
    fontWeight: '700',
    color: colores.primario,
  },
});
