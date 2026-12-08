// formato de los valores en la API REST de Firestore
export type ValorRest = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
};

export type CamposRest = Record<string, ValorRest>;

const aValor = (valor: unknown): ValorRest => {
  if (typeof valor === 'number') {
    return Number.isInteger(valor)
      ? { integerValue: String(valor) }
      : { doubleValue: valor };
  }
  if (typeof valor === 'boolean') {
    return { booleanValue: valor };
  }
  if (valor === null || valor === undefined) {
    return { nullValue: null };
  }
  return { stringValue: String(valor) };
};

const desdeValor = (valor: ValorRest): unknown => {
  if (valor.stringValue !== undefined) {
    return valor.stringValue;
  }
  if (valor.integerValue !== undefined) {
    return Number(valor.integerValue);
  }
  if (valor.doubleValue !== undefined) {
    return valor.doubleValue;
  }
  if (valor.booleanValue !== undefined) {
    return valor.booleanValue;
  }
  return null;
};

// objeto de la app -> "fields" que pide Firestore
export const aCamposRest = (datos: Record<string, unknown>): CamposRest =>
  Object.fromEntries(
    Object.entries(datos).map(([clave, valor]) => [clave, aValor(valor)]),
  );

// "fields" de Firestore -> objeto plano
export const desdeCamposRest = (
  campos: CamposRest = {},
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(campos).map(([clave, valor]) => [clave, desdeValor(valor)]),
  );

// el id es lo ultimo del "name": projects/.../documents/pedidos/<id>
export const idDeDocumento = (nombre = ''): string =>
  nombre.split('/').pop() ?? '';
