import { useCallback, useEffect, useRef, useState } from 'react';
import { Producto } from '../models/producto';
import { obtenerProductos } from '../services/catalogoService';

// carga del catalogo con sus estados de carga y error
export const useCatalogo = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string>();
  const montado = useRef(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(undefined);
    try {
      const lista = await obtenerProductos();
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

  return { productos, cargando, error, recargar: cargar };
};
