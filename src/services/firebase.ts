import {
  FIREBASE_API_KEY,
  FIREBASE_APP_ID,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_EMULADOR_HOST,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
} from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  connectAuthEmulator,
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  Firestore,
  getFirestore,
  initializeFirestore,
  setLogLevel,
} from 'firebase/firestore';
import {
  connectStorageEmulator,
  FirebaseStorage,
  getStorage,
} from 'firebase/storage';

export const PROJECT_ID = FIREBASE_PROJECT_ID;
export const EMULADOR_HOST = FIREBASE_EMULADOR_HOST || '';

const yaIniciado = getApps().length > 0;

const app = yaIniciado
  ? getApp()
  : initializeApp({
      apiKey: FIREBASE_API_KEY,
      authDomain: FIREBASE_AUTH_DOMAIN,
      projectId: FIREBASE_PROJECT_ID,
      storageBucket: FIREBASE_STORAGE_BUCKET,
      messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
      appId: FIREBASE_APP_ID,
    });

// la sesion queda guardada en el celular, asi no hay que entrar cada vez
export const auth: Auth = yaIniciado
  ? getAuth(app)
  : initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });

// long polling evita problemas de conexion de Firestore en React Native
export const db: Firestore = yaIniciado
  ? getFirestore(app)
  : initializeFirestore(app, { experimentalForceLongPolling: true });

// fotos de los comprobantes
export const storage: FirebaseStorage = getStorage(app);

// sin internet Firestore avisa de cada reconexion; solo se muestran errores
setLogLevel('error');

if (EMULADOR_HOST && !yaIniciado) {
  connectAuthEmulator(auth, `http://${EMULADOR_HOST}:9099`, {
    disableWarnings: true,
  });
  connectFirestoreEmulator(db, EMULADOR_HOST, 8080);
  connectStorageEmulator(storage, EMULADOR_HOST, 9199);
}

// URL base de la API REST de Firestore
export const URL_REST = EMULADOR_HOST
  ? `http://${EMULADOR_HOST}:8080/v1/projects/${PROJECT_ID}/databases/(default)/documents`
  : `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// las operaciones de red no se quedan colgadas si se cae el internet
export const conTiempoLimite = <T>(
  promesa: Promise<T>,
  ms = 15000,
): Promise<T> =>
  new Promise((resolve, reject) => {
    const temporizador = setTimeout(
      () => reject(new Error('tiempo-agotado')),
      ms,
    );
    promesa.then(
      valor => {
        clearTimeout(temporizador);
        resolve(valor);
      },
      error => {
        clearTimeout(temporizador);
        reject(error);
      },
    );
  });
