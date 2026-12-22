export const ROLES = ['Administrador', 'Operador', 'Consulta'] as const;

export interface Cliente {
  id?: string;
  nombre: string;
  apellido: string;
  correo: string;
  direccion: string;
  telefono: string;
  puesto: string;
  rol: string;
  empresa: string;
  /** Calificación de desempeño, 0 a 100. */
  desempeno?: number;
  /** Posición calculada por el servidor (1 = mejor). */
  ranking?: number;
}

export interface Pagina {
  items: Cliente[];
  total: number;
  page: number;
  limit: number;
}

export interface Extremos {
  total: number;
  mejores: Cliente[];
  peores: Cliente[];
}
