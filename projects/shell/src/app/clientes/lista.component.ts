import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cliente } from '../core/cliente';
import { ClientesService } from '../core/clientes.service';

@Component({
  selector: 'app-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-md-center mb-3">
      <h2 class="h4 mb-0">
        Clientes <span class="badge rounded-pill text-bg-success">{{ total() }}</span>
      </h2>
      <div class="input-group" style="max-width: 360px">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input
          class="form-control"
          type="search"
          placeholder="Buscar por nombre, correo o empresa"
          aria-label="Buscar"
          (input)="buscar($any($event.target).value)"
        />
      </div>
    </div>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    <div class="card shadow-sm border-0">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th class="text-center">#</th>
              <th>Cliente</th>
              <th class="d-none d-md-table-cell">Empresa</th>
              <th class="d-none d-lg-table-cell">Puesto</th>
              <th class="d-none d-lg-table-cell">Teléfono</th>
              <th>Rol</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (c of clientes(); track c.id) {
              <tr>
                <td class="text-center fw-bold">{{ c.ranking }}</td>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <span class="avatar">{{ c.nombre[0] }}{{ c.apellido[0] }}</span>
                    <div>
                      <div class="fw-semibold">{{ c.nombre }} {{ c.apellido }}</div>
                      <small class="text-muted">{{ c.correo }}</small>
                    </div>
                  </div>
                </td>
                <td class="d-none d-md-table-cell">{{ c.empresa || '—' }}</td>
                <td class="d-none d-lg-table-cell">{{ c.puesto || '—' }}</td>
                <td class="d-none d-lg-table-cell">{{ c.telefono || '—' }}</td>
                <td>
                  <span class="badge rounded-pill text-bg-light border">{{ c.rol }}</span>
                </td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-verde me-1" [routerLink]="['/clientes', c.id]" aria-label="Editar"
                    ><i class="bi bi-pencil"></i
                  ></a>
                  <button class="btn btn-sm btn-outline-danger" (click)="eliminar(c)" aria-label="Eliminar">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="7" class="text-center text-muted py-5">
                  @if (cargando()) {
                    Cargando…
                  } @else {
                    No hay clientes. Agrega el primero.
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (paginas() > 1) {
      <nav class="d-flex justify-content-center align-items-center gap-3 mt-3" aria-label="Paginación">
        <button class="btn btn-outline-verde rounded-pill" [disabled]="pagina() <= 1" (click)="ir(pagina() - 1)">
          Anterior
        </button>
        <span class="text-muted">Página {{ pagina() }} de {{ paginas() }}</span>
        <button
          class="btn btn-outline-verde rounded-pill"
          [disabled]="pagina() >= paginas()"
          (click)="ir(pagina() + 1)"
        >
          Siguiente
        </button>
      </nav>
    }
  `
})
export class ListaComponent implements OnInit {
  private svc = inject(ClientesService);
  private limite = 10;
  private espera?: ReturnType<typeof setTimeout>;
  private texto = '';
  clientes = signal<Cliente[]>([]);
  total = signal(0);
  pagina = signal(1);
  paginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limite)));
  cargando = signal(true);
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  /** Espera 300 ms tras la última tecla antes de pedir al servidor. */
  buscar(q: string) {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => {
      this.texto = q;
      this.pagina.set(1);
      this.cargar();
    }, 300);
  }

  ir(p: number) {
    this.pagina.set(p);
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.svc.listar(this.texto, this.pagina(), this.limite).subscribe({
      next: (r) => {
        this.clientes.set(r.items);
        this.total.set(r.total);
        this.cargando.set(false);
        this.error.set('');
        if (!r.items.length && r.total > 0 && this.pagina() > 1) this.ir(this.paginas());
      },
      error: () => {
        this.error.set('No se pudo cargar la lista. ¿Está corriendo el servidor?');
        this.cargando.set(false);
      }
    });
  }

  eliminar(c: Cliente) {
    if (!c.id || !confirm(`¿Eliminar a ${c.nombre} ${c.apellido}?`)) return;
    this.svc.eliminar(c.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar.')
    });
  }
}
