import {
  borrarDefinitivo,
  combinarRemotos,
  listarPendientes,
  marcarSincronizado,
} from '../database/pedidosRepository';
import {
  borrarPedidoRemoto,
  descargarPedidos,
  subirPedido,
} from './pedidosRemotos';

export interface ResultadoSincronizacion {
  subidos: number;
  fallidos: number;
  descargado: boolean;
}

// 1. sube lo pendiente de SQLite  2. trae lo de Firestore sin pisar lo pendiente
const ejecutar = async (
  usuarioId: string,
): Promise<ResultadoSincronizacion> => {
  const pendientes = await listarPendientes(usuarioId);
  let subidos = 0;
  let fallidos = 0;

  for (const { pedido, eliminado, enNube } of pendientes) {
    try {
      if (eliminado) {
        if (enNube) {
          await borrarPedidoRemoto(pedido.id);
        }
        await borrarDefinitivo(pedido.id);
      } else {
        await subirPedido(pedido);
        await marcarSincronizado(pedido);
      }
      subidos++;
    } catch (error) {
      // se queda pendiente y se intenta en la siguiente sincronizacion
      fallidos++;
      console.warn(`No se pudo sincronizar ${pedido.id}`, error);
    }
  }

  let descargado = false;
  try {
    const remotos = await descargarPedidos(usuarioId);
    await combinarRemotos(usuarioId, remotos);
    descargado = true;
  } catch (error) {
    console.warn('No se pudieron descargar los pedidos', error);
  }

  return { subidos, fallidos, descargado };
};

// nunca corren dos a la vez: si llega otro pedido mientras tanto,
// se deja una sola vuelta mas en cola
let enCurso: Promise<ResultadoSincronizacion> | null = null;
let enCola: Promise<ResultadoSincronizacion> | null = null;

export const sincronizarPedidos = (
  usuarioId: string,
): Promise<ResultadoSincronizacion> => {
  if (!enCurso) {
    enCurso = ejecutar(usuarioId).finally(() => {
      enCurso = null;
    });
    return enCurso;
  }
  if (!enCola) {
    enCola = enCurso.catch(() => null).then(() => {
      enCola = null;
      return sincronizarPedidos(usuarioId);
    });
  }
  return enCola;
};
