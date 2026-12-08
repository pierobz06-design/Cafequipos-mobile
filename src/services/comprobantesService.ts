import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { Pedido } from '../models/pedido';
import { conTiempoLimite, storage } from './firebase';

// cada vendedor tiene su carpeta: comprobantes/{uid}/{idPedido}.jpg
const rutaDe = (pedido: Pick<Pedido, 'id' | 'usuarioId'>) =>
  `comprobantes/${pedido.usuarioId}/${pedido.id}.jpg`;

// sube la foto guardada en el celular y devuelve su URL
export const subirComprobante = async (pedido: Pedido): Promise<string> => {
  const archivo = await (await fetch(pedido.comprobanteLocal)).blob();
  const destino = ref(storage, rutaDe(pedido));
  await conTiempoLimite(
    uploadBytes(destino, archivo, { contentType: 'image/jpeg' }),
    60000,
  );
  return conTiempoLimite(getDownloadURL(destino));
};

export const borrarComprobante = async (pedido: Pedido): Promise<void> => {
  try {
    await conTiempoLimite(deleteObject(ref(storage, rutaDe(pedido))));
  } catch (error) {
    // si la foto ya no existe no pasa nada
    if ((error as { code?: string }).code !== 'storage/object-not-found') {
      throw error;
    }
  }
};
