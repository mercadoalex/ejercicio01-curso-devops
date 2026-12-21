import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Cliente, Extremos, Pagina } from './cliente';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private base = '/api/clientes';

  listar(q = '', page = 1, limit = 10): Observable<Pagina> {
    return this.http.get<Pagina>(this.base, { params: { q, page, limit } });
  }
  obtener(id: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.base}/${id}`);
  }
  crear(c: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(this.base, c);
  }
  actualizar(id: string, c: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.base}/${id}`, c);
  }
  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }
  ranking(n = 5): Observable<Extremos> {
    return this.http.get<Extremos>('/api/ranking', { params: { n } });
  }
  empresas(): Observable<string[]> {
    return this.http.get<string[]>('/api/empresas');
  }
}
