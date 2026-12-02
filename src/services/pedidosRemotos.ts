import {
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { Pedido } from '../models/pedido';
import { conTiempoLimite, db } from './firebase';

const COLECCION = 'pedidos';

// lo que se guarda en Firestore (sin datos que solo sirven en el celular)
const aDocumento = ({ sincronizado: _s, id: _id, ...datos }: Pedido) => datos;

const desdeDocumento = (id: string, datos: Record<string, unknown>): Pedido => ({
  id,
  numero: Number(datos.numero),
  usuarioId: String(datos.usuarioId),
  clienteNombre: String(datos.clienteNombre ?? ''),
  telefono: String(datos.telefono ?? ''),
  producto: String(datos.producto ?? ''),
  tipo: datos.tipo as Pedido['tipo'],
  prioridad: datos.prioridad as Pedido['prioridad'],
  descripcion: String(datos.descripcion ?? ''),
  cantidad: Number(datos.cantidad ?? 1),
  precio: Number(datos.precio ?? 0),
  estado: datos.estado as Pedido['estado'],
  fechaRegistro: String(datos.fechaRegistro),
  fechaActualizacion: String(datos.fechaActualizacion ?? datos.fechaRegistro),
  sincronizado: true,
});

// setDoc con el mismo id crea o reemplaza, asi no se duplica
export const subirPedido = (pedido: Pedido): Promise<void> =>
  conTiempoLimite(setDoc(doc(db, COLECCION, pedido.id), aDocumento(pedido)));

export const borrarPedidoRemoto = (id: string): Promise<void> =>
  conTiempoLimite(deleteDoc(doc(db, COLECCION, id)));

export const descargarPedidos = async (usuarioId: string): Promise<Pedido[]> => {
  const resultado = await conTiempoLimite(
    getDocsFromServer(
      query(collection(db, COLECCION), where('usuarioId', '==', usuarioId)),
    ),
  );
  return resultado.docs.map(documento =>
    desdeDocumento(documento.id, documento.data()),
  );
};
