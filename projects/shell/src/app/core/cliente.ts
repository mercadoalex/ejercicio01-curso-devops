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
}

export interface Pagina {
  items: Cliente[];
  total: number;
  page: number;
  limit: number;
}
