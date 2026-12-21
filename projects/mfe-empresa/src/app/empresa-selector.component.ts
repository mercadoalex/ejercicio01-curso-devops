import { Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';

/**
 * Microfrontend: <mfe-empresa empresa="..." empresas='["A","B"]'></mfe-empresa>
 * Evento: empresaChange (detail = nombre de la empresa)
 */
@Component({
  selector: 'mfe-empresa',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="card border-0 shadow-sm">
      <div class="card-body">
        <label class="form-label fw-semibold" for="empresa">
          <span class="badge rounded-pill me-1 insignia">&#127970;</span> Empresa a la que pertenece
        </label>
        <input
          id="empresa"
          class="form-control form-control-lg"
          list="lista-empresas"
          placeholder="Escribe o elige una empresa"
          autocomplete="off"
          [value]="valor()"
          (input)="cambiar($any($event.target).value)"
        />
        <datalist id="lista-empresas">
          @for (e of opciones(); track e) {
            <option [value]="e"></option>
          }
        </datalist>
        @if (opciones().length) {
          <div class="mt-2 d-flex flex-wrap gap-2">
            @for (e of opciones(); track e) {
              <button
                type="button"
                class="btn btn-sm rounded-pill"
                [class.btn-success]="e === valor()"
                [class.btn-outline-success]="e !== valor()"
                (click)="cambiar(e)"
              >
                {{ e }}
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      mfe-empresa {
        display: block;
      }
      .insignia {
        background: #00a651;
      }
      .btn-success {
        --bs-btn-bg: #00a651;
        --bs-btn-border-color: #00a651;
      }
      .btn-outline-success {
        --bs-btn-color: #00a651;
        --bs-btn-border-color: #00a651;
        --bs-btn-hover-bg: #00a651;
      }
      .form-control:focus {
        border-color: #00a651;
        box-shadow: 0 0 0 0.25rem rgba(0, 166, 81, 0.25);
      }
    `
  ]
})
export class EmpresaSelectorComponent {
  empresa = input<string>('');
  empresas = input<string[] | string>([]);
  empresaChange = output<string>();

  private editado = signal<string | null>(null);
  valor = computed(() => this.editado() ?? this.empresa() ?? '');
  opciones = computed(() => {
    const e = this.empresas();
    if (Array.isArray(e)) return e;
    try {
      const p = JSON.parse(e || '[]');
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  });

  cambiar(v: string) {
    this.editado.set(v);
    this.empresaChange.emit(v.trim());
  }
}
