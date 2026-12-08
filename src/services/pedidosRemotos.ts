import { Pedido } from '../models/pedido';
import {
  aCamposRest,
  CamposRest,
  desdeCamposRest,
  idDeDocumento,
} from '../utils/firestoreRest';
import { pedirRest } from './apiRest';

const COLECCION = 'pedidos';

// lo que se guarda en Firestore (sin datos que solo sirven en el celular)
const aDocumento = ({
  sincronizado: _s,
  id: _id,
  comprobanteLocal: _c,
  ...datos
}: Pedido) => ({
  fields: aCamposRest(datos),
});

const desdeDocumento = (id: string, campos?: CamposRest): Pedido => {
  const datos = desdeCamposRest(campos);
  return {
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
    comprobanteUrl: String(datos.comprobanteUrl ?? ''),
    comprobanteLocal: '',
    sincronizado: true,
  };
};

// PATCH al documento con el id del pedido: lo crea o lo reemplaza,
// asi aunque se suba dos veces no se duplica
export const subirPedido = async (pedido: Pedido): Promise<void> => {
  await pedirRest(`/${COLECCION}/${pedido.id}`, 'PATCH', aDocumento(pedido));
};

export const borrarPedidoRemoto = async (id: string): Promise<void> => {
  await pedirRest(`/${COLECCION}/${id}`, 'DELETE');
};

type FilaConsulta = { document?: { name?: string; fields?: CamposRest } };

// POST :runQuery con los pedidos del vendedor
export const descargarPedidos = async (usuarioId: string): Promise<Pedido[]> => {
  const filas = await pedirRest<FilaConsulta[]>(':runQuery', 'POST', {
    structuredQuery: {
      from: [{ collectionId: COLECCION }],
      where: {
        fieldFilter: {
          field: { fieldPath: 'usuarioId' },
          op: 'EQUAL',
          value: { stringValue: usuarioId },
        },
      },
    },
  });
  // si no hay pedidos llega una sola fila sin "document"
  return filas
    .filter(fila => fila.document?.name)
    .map(fila =>
      desdeDocumento(idDeDocumento(fila.document!.name), fila.document!.fields),
    );
};
