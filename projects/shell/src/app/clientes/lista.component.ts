import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cliente } from '../core/cliente';
import { ClientesService } from '../core/clientes.service';

@Component({
  selector: 'app-lista',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-md-center mb-3">
      <h2 class="h4 mb-0">Clientes <span class="badge rounded-pill text-bg-success">{{ filtrados().length }}</span></h2>
      <div class="input-group" style="max-width: 360px">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input class="form-control" type="search" placeholder="Buscar por nombre, correo o empresa"
          aria-label="Buscar" (input)="busqueda.set($any($event.target).value)" />
      </div>
    </div>

    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }

    <div class="card shadow-sm border-0">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr><th>Cliente</th><th class="d-none d-md-table-cell">Empresa</th><th class="d-none d-lg-table-cell">Puesto</th>
              <th class="d-none d-lg-table-cell">Teléfono</th><th>Rol</th><th class="text-end">Acciones</th></tr>
          </thead>
          <tbody>
            @for (c of filtrados(); track c.id) {
              <tr>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <span class="avatar">{{ c.nombre[0] }}{{ c.apellido[0] }}</span>
                    <div><div class="fw-semibold">{{ c.nombre }} {{ c.apellido }}</div>
                      <small class="text-muted">{{ c.correo }}</small></div>
                  </div>
                </td>
                <td class="d-none d-md-table-cell">{{ c.empresa || '—' }}</td>
                <td class="d-none d-lg-table-cell">{{ c.puesto || '—' }}</td>
                <td class="d-none d-lg-table-cell">{{ c.telefono || '—' }}</td>
                <td><span class="badge rounded-pill text-bg-light border">{{ c.rol }}</span></td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-verde me-1" [routerLink]="['/clientes', c.id]" aria-label="Editar"><i class="bi bi-pencil"></i></a>
                  <button class="btn btn-sm btn-outline-danger" (click)="eliminar(c)" aria-label="Eliminar"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-center text-muted py-5">
                @if (cargando()) { Cargando… } @else { No hay clientes. Agrega el primero. }
              </td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ListaComponent implements OnInit {
  private svc = inject(ClientesService);
  clientes = signal<Cliente[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal('');

  filtrados = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    if (!q) return this.clientes();
    return this.clientes().filter((c) =>
      [c.nombre, c.apellido, c.correo, c.empresa, c.puesto].some((v) => (v || '').toLowerCase().includes(q))
    );
  });

  ngOnInit() { this.cargar(); }

  cargar() {
    this.svc.listar().subscribe({
      next: (d) => { this.clientes.set(d); this.cargando.set(false); },
      error: () => { this.error.set('No se pudo cargar la lista. ¿Está corriendo el servidor?'); this.cargando.set(false); }
    });
  }

  eliminar(c: Cliente) {
    if (!c.id || !confirm(`¿Eliminar a ${c.nombre} ${c.apellido}?`)) return;
    this.svc.eliminar(c.id).subscribe({
      next: () => this.clientes.update((l) => l.filter((x) => x.id !== c.id)),
      error: () => this.error.set('No se pudo eliminar.')
    });
  }
}
