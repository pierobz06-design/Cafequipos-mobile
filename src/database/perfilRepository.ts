import { Usuario } from '../models/usuario';
import { obtenerDb } from './db';

// copia local del perfil para abrir la app sin internet (sin contraseña)
export const guardarPerfil = async (usuario: Usuario): Promise<void> => {
  const db = await obtenerDb();
  await db.execute(
    `INSERT OR REPLACE INTO perfiles
     (id, nombre, usuario, correo, telefono, cargo, fecha_registro)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      usuario.id,
      usuario.nombre,
      usuario.usuario,
      usuario.correo,
      usuario.telefono,
      usuario.cargo,
      usuario.fechaRegistro,
    ],
  );
};

export const obtenerPerfil = async (id: string): Promise<Usuario | null> => {
  const db = await obtenerDb();
  const { rows } = await db.execute('SELECT * FROM perfiles WHERE id = ?', [
    id,
  ]);
  const fila = rows[0];
  if (!fila) {
    return null;
  }
  return {
    id: String(fila.id),
    nombre: String(fila.nombre),
    usuario: String(fila.usuario),
    correo: String(fila.correo),
    telefono: String(fila.telefono),
    cargo: fila.cargo as Usuario['cargo'],
    fechaRegistro: String(fila.fecha_registro),
  };
};
