import {
  borrarDefinitivo,
  combinarRemotos,
  guardarComprobanteSubido,
  listarPendientes,
  marcarSincronizado,
} from '../database/pedidosRepository';
import { Pedido } from '../models/pedido';
import { borrarComprobante, subirComprobante } from './comprobantesService';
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

// si tiene foto nueva primero va a Storage, y el pedido se sube con su URL
const conComprobanteSubido = async (pedido: Pedido): Promise<Pedido> => {
  if (!pedido.comprobanteLocal) {
    return pedido;
  }
  const url = await subirComprobante(pedido);
  await guardarComprobanteSubido(pedido.id, pedido.comprobanteLocal, url);
  return { ...pedido, comprobanteUrl: url, comprobanteLocal: '' };
};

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
          if (pedido.comprobanteUrl) {
            await borrarComprobante(pedido);
          }
          await borrarPedidoRemoto(pedido.id);
        }
        await borrarDefinitivo(pedido.id);
      } else {
        const listo = await conComprobanteSubido(pedido);
        await subirPedido(listo);
        await marcarSincronizado(listo);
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
