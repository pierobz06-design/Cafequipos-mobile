import { CambiosPedido, Pedido } from '../models/pedido';
import { obtenerDb } from './db';

type Fila = Record<string, unknown>;

const aPedido = (fila: Fila): Pedido => ({
  id: String(fila.id),
  numero: Number(fila.numero),
  usuarioId: String(fila.usuario_id),
  clienteNombre: String(fila.cliente_nombre),
  telefono: String(fila.telefono),
  producto: String(fila.producto),
  tipo: fila.tipo as Pedido['tipo'],
  prioridad: fila.prioridad as Pedido['prioridad'],
  descripcion: String(fila.descripcion),
  cantidad: Number(fila.cantidad),
  precio: Number(fila.precio),
  estado: fila.estado as Pedido['estado'],
  fechaRegistro: String(fila.fecha_registro),
  fechaActualizacion: String(fila.fecha_actualizacion),
  comprobanteUrl: String(fila.comprobante_url ?? ''),
  comprobanteLocal: String(fila.comprobante_local ?? ''),
  sincronizado: Number(fila.sincronizado) === 1,
});

// pedido pendiente de subir, con datos para saber que hacer en la nube
export interface PedidoPendiente {
  pedido: Pedido;
  eliminado: boolean;
  enNube: boolean;
}

const COLUMNAS = `id, numero, usuario_id, cliente_nombre, telefono, producto, tipo,
  prioridad, descripcion, cantidad, precio, estado, fecha_registro,
  fecha_actualizacion, comprobante_url`;

const valores = (p: Pedido) => [
  p.id,
  p.numero,
  p.usuarioId,
  p.clienteNombre,
  p.telefono,
  p.producto,
  p.tipo,
  p.prioridad,
  p.descripcion,
  p.cantidad,
  p.precio,
  p.estado,
  p.fechaRegistro,
  p.fechaActualizacion,
  p.comprobanteUrl,
];

// un ? por cada columna de COLUMNAS
const MARCAS = Array(15).fill('?').join(', ');

export const listarPedidos = async (usuarioId: string): Promise<Pedido[]> => {
  const db = await obtenerDb();
  const { rows } = await db.execute(
    `SELECT * FROM pedidos WHERE usuario_id = ? AND eliminado = 0
     ORDER BY fecha_registro DESC`,
    [usuarioId],
  );
  return rows.map(aPedido);
};

export const siguienteNumero = async (usuarioId: string): Promise<number> => {
  const db = await obtenerDb();
  const { rows } = await db.execute(
    'SELECT MAX(numero) AS ultimo FROM pedidos WHERE usuario_id = ?',
    [usuarioId],
  );
  return Number(rows[0]?.ultimo ?? 0) + 1;
};

export const insertarPedido = async (pedido: Pedido): Promise<void> => {
  const db = await obtenerDb();
  await db.execute(
    `INSERT INTO pedidos (${COLUMNAS}, sincronizado, en_nube, eliminado)
     VALUES (${MARCAS}, 0, 0, 0)`,
    valores(pedido),
  );
};

export const actualizarPedido = async (
  id: string,
  cambios: CambiosPedido,
): Promise<void> => {
  const columnas: Record<keyof CambiosPedido, string> = {
    estado: 'estado',
    prioridad: 'prioridad',
    descripcion: 'descripcion',
    cantidad: 'cantidad',
    precio: 'precio',
  };
  const claves = (Object.keys(cambios) as (keyof CambiosPedido)[]).filter(
    clave => cambios[clave] !== undefined,
  );
  if (claves.length === 0) {
    return;
  }
  const db = await obtenerDb();
  await db.execute(
    `UPDATE pedidos SET ${claves.map(c => `${columnas[c]} = ?`).join(', ')},
     fecha_actualizacion = ?, sincronizado = 0 WHERE id = ?`,
    [
      ...claves.map(c => cambios[c] as string | number),
      new Date().toISOString(),
      id,
    ],
  );
};

// la foto queda en el celular y se sube a Storage en la sincronizacion
export const adjuntarComprobante = async (
  id: string,
  rutaLocal: string,
): Promise<void> => {
  const db = await obtenerDb();
  await db.execute(
    `UPDATE pedidos SET comprobante_local = ?, fecha_actualizacion = ?,
     sincronizado = 0 WHERE id = ?`,
    [rutaLocal, new Date().toISOString(), id],
  );
};

// ya subida: se guarda la URL y se limpia la ruta local
// (si mientras tanto eligieron otra foto, esa se respeta)
export const guardarComprobanteSubido = async (
  id: string,
  rutaLocal: string,
  url: string,
): Promise<void> => {
  const db = await obtenerDb();
  await db.execute(
    `UPDATE pedidos SET comprobante_url = ?,
     comprobante_local = CASE WHEN comprobante_local = ? THEN '' ELSE comprobante_local END
     WHERE id = ?`,
    [url, rutaLocal, id],
  );
};

// si nunca se subio se borra de una vez, si no queda marcado para borrarlo en la nube
export const eliminarPedido = async (id: string): Promise<void> => {
  const db = await obtenerDb();
  await db.execute('DELETE FROM pedidos WHERE id = ? AND en_nube = 0', [id]);
  await db.execute(
    `UPDATE pedidos SET eliminado = 1, sincronizado = 0,
     fecha_actualizacion = ? WHERE id = ?`,
    [new Date().toISOString(), id],
  );
};

export const listarPendientes = async (
  usuarioId: string,
): Promise<PedidoPendiente[]> => {
  const db = await obtenerDb();
  const { rows } = await db.execute(
    'SELECT * FROM pedidos WHERE usuario_id = ? AND sincronizado = 0',
    [usuarioId],
  );
  return rows.map(fila => ({
    pedido: aPedido(fila),
    eliminado: Number(fila.eliminado) === 1,
    enNube: Number(fila.en_nube) === 1,
  }));
};

export const contarPendientes = async (usuarioId: string): Promise<number> => {
  const db = await obtenerDb();
  const { rows } = await db.execute(
    'SELECT COUNT(*) AS total FROM pedidos WHERE usuario_id = ? AND sincronizado = 0',
    [usuarioId],
  );
  return Number(rows[0]?.total ?? 0);
};

// solo se marca si nadie lo edito mientras se subia
export const marcarSincronizado = async (pedido: Pedido): Promise<void> => {
  const db = await obtenerDb();
  await db.execute(
    `UPDATE pedidos SET sincronizado = 1, en_nube = 1
     WHERE id = ? AND fecha_actualizacion = ?`,
    [pedido.id, pedido.fechaActualizacion],
  );
};

export const borrarDefinitivo = async (id: string): Promise<void> => {
  const db = await obtenerDb();
  await db.execute('DELETE FROM pedidos WHERE id = ? AND eliminado = 1', [id]);
};

// trae lo de la nube sin pisar lo que aun no se sube
export const combinarRemotos = async (
  usuarioId: string,
  remotos: Pedido[],
): Promise<void> => {
  const db = await obtenerDb();
  await db.transaction(async tx => {
    for (const pedido of remotos) {
      await tx.execute(
        `INSERT INTO pedidos (${COLUMNAS}, sincronizado, en_nube, eliminado)
         VALUES (${MARCAS}, 1, 1, 0)
         ON CONFLICT(id) DO UPDATE SET
           numero = excluded.numero,
           cliente_nombre = excluded.cliente_nombre,
           telefono = excluded.telefono,
           producto = excluded.producto,
           tipo = excluded.tipo,
           prioridad = excluded.prioridad,
           descripcion = excluded.descripcion,
           cantidad = excluded.cantidad,
           precio = excluded.precio,
           estado = excluded.estado,
           fecha_registro = excluded.fecha_registro,
           fecha_actualizacion = excluded.fecha_actualizacion,
           comprobante_url = excluded.comprobante_url,
           en_nube = 1
         WHERE pedidos.sincronizado = 1`,
        valores(pedido),
      );
    }

    // lo que ya estaba subido y no aparece en la nube fue eliminado en otro lado
    const ids = remotos.map(p => p.id);
    const marcas = ids.map(() => '?').join(', ');
    await tx.execute(
      `DELETE FROM pedidos WHERE usuario_id = ? AND sincronizado = 1
       ${ids.length ? `AND id NOT IN (${marcas})` : ''}`,
      [usuarioId, ...ids],
    );
  });
};
