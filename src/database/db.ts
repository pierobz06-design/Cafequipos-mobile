import { DB, open } from '@op-engineering/op-sqlite';

// cada cambio de estructura va como una version nueva, nunca se borran tablas
const MIGRACIONES: string[][] = [
  // version 1
  [
    `CREATE TABLE IF NOT EXISTS pedidos (
      id TEXT PRIMARY KEY NOT NULL,
      numero INTEGER NOT NULL,
      usuario_id TEXT NOT NULL,
      cliente_nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      producto TEXT NOT NULL,
      tipo TEXT NOT NULL,
      prioridad TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      precio REAL NOT NULL,
      estado TEXT NOT NULL,
      fecha_registro TEXT NOT NULL,
      fecha_actualizacion TEXT NOT NULL,
      sincronizado INTEGER NOT NULL DEFAULT 0,
      en_nube INTEGER NOT NULL DEFAULT 0,
      eliminado INTEGER NOT NULL DEFAULT 0
    )`,
    'CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos (usuario_id)',
    `CREATE TABLE IF NOT EXISTS perfiles (
      id TEXT PRIMARY KEY NOT NULL,
      nombre TEXT NOT NULL,
      usuario TEXT NOT NULL,
      correo TEXT NOT NULL,
      telefono TEXT NOT NULL,
      cargo TEXT NOT NULL,
      fecha_registro TEXT NOT NULL
    )`,
  ],
  // version 2: foto del comprobante
  [
    "ALTER TABLE pedidos ADD COLUMN comprobante_url TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE pedidos ADD COLUMN comprobante_local TEXT NOT NULL DEFAULT ''",
  ],
];

let conexion: DB | null = null;
let lista: Promise<DB> | null = null;

const migrar = async (base: DB) => {
  const resultado = await base.execute('PRAGMA user_version');
  const version = Number(resultado.rows[0]?.user_version ?? 0);

  for (let i = version; i < MIGRACIONES.length; i++) {
    await base.transaction(async tx => {
      for (const sentencia of MIGRACIONES[i]) {
        await tx.execute(sentencia);
      }
    });
    await base.execute(`PRAGMA user_version = ${i + 1}`);
  }
};

// se abre una sola vez y se reutiliza
export const obtenerDb = (): Promise<DB> => {
  if (conexion) {
    return Promise.resolve(conexion);
  }
  if (!lista) {
    lista = (async () => {
      const base = open({ name: 'cafequipos.db' });
      await migrar(base);
      conexion = base;
      return base;
    })().catch(error => {
      lista = null;
      throw error;
    });
  }
  return lista;
};
