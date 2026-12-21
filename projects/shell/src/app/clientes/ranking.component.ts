import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Extremos } from '../core/cliente';
import { ClientesService } from '../core/clientes.service';

@Component({
  selector: 'app-ranking',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <h2 class="h4 mb-1">Ranking de desempeño</h2>
    <p class="text-muted">Ordenado de mayor a menor. Total de clientes: {{ datos()?.total ?? 0 }}.</p>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    @if (datos(); as d) {
      <div class="row g-4">
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-success text-white fw-semibold">
              <i class="bi bi-trophy-fill"></i> 5 mejores clientes
            </div>
            <ul class="list-group list-group-flush">
              @for (c of d.mejores; track c.id) {
                <li class="list-group-item d-flex align-items-center gap-3">
                  <span class="badge rounded-pill text-bg-success fs-6">{{ c.ranking }}</span>
                  <div class="flex-grow-1">
                    <a class="fw-semibold text-decoration-none" [routerLink]="['/clientes', c.id]"
                      >{{ c.nombre }} {{ c.apellido }}</a
                    >
                    <div class="small text-muted">{{ c.empresa || '—' }}</div>
                  </div>
                  <div class="text-end" style="min-width: 90px">
                    <strong>{{ c.desempeno }}</strong>
                    <div class="progress" style="height: 6px">
                      <div class="progress-bar bg-success" [style.width.%]="c.desempeno"></div>
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </div>
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-danger text-white fw-semibold">
              <i class="bi bi-exclamation-triangle-fill"></i> 5 peores clientes
            </div>
            <ul class="list-group list-group-flush">
              @for (c of d.peores; track c.id) {
                <li class="list-group-item d-flex align-items-center gap-3">
                  <span class="badge rounded-pill text-bg-danger fs-6">{{ c.ranking }}</span>
                  <div class="flex-grow-1">
                    <a class="fw-semibold text-decoration-none" [routerLink]="['/clientes', c.id]"
                      >{{ c.nombre }} {{ c.apellido }}</a
                    >
                    <div class="small text-muted">{{ c.empresa || '—' }}</div>
                  </div>
                  <div class="text-end" style="min-width: 90px">
                    <strong>{{ c.desempeno }}</strong>
                    <div class="progress" style="height: 6px">
                      <div class="progress-bar bg-danger" [style.width.%]="c.desempeno"></div>
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    } @else if (!error()) {
      <div class="text-muted">Cargando…</div>
    }
  `
})
export class RankingComponent implements OnInit {
  private svc = inject(ClientesService);
  datos = signal<Extremos | null>(null);
  error = signal('');

  ngOnInit() {
    this.svc.ranking(5).subscribe({
      next: (d) => this.datos.set(d),
      error: () => this.error.set('No se pudo cargar el ranking.')
    });
  }
}
