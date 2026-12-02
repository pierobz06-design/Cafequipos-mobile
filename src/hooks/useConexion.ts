import { useEffect, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

const hayInternet = (estado: NetInfoState) =>
  estado.isConnected === true && estado.isInternetReachable !== false;

// true cuando el celular tiene internet
export const useConexion = (): boolean => {
  const [conectado, setConectado] = useState(true);

  useEffect(() => {
    NetInfo.fetch().then(estado => setConectado(hayInternet(estado)));
    return NetInfo.addEventListener(estado => setConectado(hayInternet(estado)));
  }, []);

  return conectado;
};
