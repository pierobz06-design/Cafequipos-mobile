import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { obtenerPerfil, guardarPerfil } from '../database/perfilRepository';
import {
  DatosLogin,
  DatosRegistro,
  ErroresRegistro,
  Usuario,
} from '../models/usuario';
import {
  limpiarNombre,
  mensajeErrorAuth,
  normalizarUsuario,
} from '../utils/usuarios';
import { auth, conTiempoLimite, db } from './firebase';

const codigoDe = (error: unknown): string | undefined =>
  (error as { code?: string })?.code ?? (error as Error)?.message;

// error con el campo del formulario que hay que marcar
const errorConCampos = (campos: ErroresRegistro) =>
  Object.assign(new Error('Revisa los campos marcados'), { campos });

// perfil: primero la copia local, si no hay se trae de Firestore
export const cargarPerfil = async (user: User): Promise<Usuario | null> => {
  const local = await obtenerPerfil(user.uid);
  if (local) {
    return local;
  }
  try {
    const documento = await conTiempoLimite(
      getDoc(doc(db, 'usuarios', user.uid)),
    );
    if (!documento.exists()) {
      return null;
    }
    const perfil = { id: user.uid, ...documento.data() } as Usuario;
    await guardarPerfil(perfil);
    return perfil;
  } catch {
    return null;
  }
};

export const escucharSesion = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);

export const iniciarSesion = async ({
  correo,
  clave,
}: DatosLogin): Promise<User> => {
  try {
    const { user } = await signInWithEmailAndPassword(
      auth,
      normalizarUsuario(correo),
      clave,
    );
    return user;
  } catch (error) {
    throw new Error(mensajeErrorAuth(codigoDe(error)));
  }
};

export const registrarCuenta = async (
  datos: DatosRegistro,
): Promise<Usuario> => {
  const correo = normalizarUsuario(datos.correo);
  const nombreUsuario = normalizarUsuario(datos.usuario);

  let user: User;
  try {
    ({ user } = await createUserWithEmailAndPassword(
      auth,
      correo,
      datos.clave,
    ));
  } catch (error) {
    if (codigoDe(error) === 'auth/email-already-in-use') {
      throw errorConCampos({ correo: 'Ya existe una cuenta con este correo' });
    }
    throw new Error(mensajeErrorAuth(codigoDe(error)));
  }

  const perfil: Usuario = {
    id: user.uid,
    nombre: limpiarNombre(datos.nombre),
    usuario: nombreUsuario,
    correo,
    telefono: datos.telefono,
    cargo: datos.cargo,
    fechaRegistro: new Date().toISOString(),
  };

  try {
    // el nombre de usuario se reserva en la misma transaccion que el perfil
    await conTiempoLimite(
      runTransaction(db, async tx => {
        const reservado = doc(db, 'nombresUsuario', nombreUsuario);
        if ((await tx.get(reservado)).exists()) {
          throw new Error('usuario-en-uso');
        }
        tx.set(reservado, { uid: user.uid });
        const { id, ...datosPerfil } = perfil;
        tx.set(doc(db, 'usuarios', id), datosPerfil);
      }),
    );
  } catch (error) {
    // si falla no queda una cuenta a medias
    await user.delete().catch(() => signOut(auth));
    if (codigoDe(error) === 'usuario-en-uso') {
      throw errorConCampos({ usuario: 'Este usuario ya está en uso' });
    }
    throw new Error(mensajeErrorAuth(codigoDe(error)));
  }

  await guardarPerfil(perfil);
  return perfil;
};

export const cerrarSesion = () => signOut(auth);
