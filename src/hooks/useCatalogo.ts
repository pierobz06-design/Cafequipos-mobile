import { useCallback, useEffect, useRef, useState } from 'react';
import { Producto } from '../models/producto';
import { obtenerProductos } from '../services/catalogoService';
import { useConexion } from './useConexion';

// ultima lista recibida, para que otra pantalla la muestre sin esperar
let ultimaLista: Producto[] = [];

// carga del catalogo con sus estados de carga y error
export const useCatalogo = () => {
  const [productos, setProductos] = useState<Producto[]>(ultimaLista);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string>();
  const montado = useRef(true);
  const conectado = useConexion();

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(undefined);
    try {
      const lista = await obtenerProductos();
      ultimaLista = lista;
      if (montado.current) {
        setProductos(lista);
      }
    } catch (e) {
      if (montado.current) {
        setError((e as Error).message);
      }
    } finally {
      if (montado.current) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    cargar();
    return () => {
      montado.current = false;
    };
  }, [cargar]);

  // si fallo por falta de internet, se vuelve a pedir cuando regresa la señal
  useEffect(() => {
    if (conectado && error) {
      cargar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conectado]);

  return { productos, cargando, error, recargar: cargar };
};
