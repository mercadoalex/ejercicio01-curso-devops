import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ROLES } from '../core/cliente';
import { ClientesService } from '../core/clientes.service';
import { MfeLoaderService } from '../core/mfe-loader.service';

@Component({
  selector: 'app-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="row justify-content-center">
      <div class="col-12 col-lg-9">
        <div class="card shadow-sm border-0">
          <div class="card-body p-4">
            <h2 class="h4 mb-4">{{ id ? 'Editar cliente' : 'Nuevo cliente' }}</h2>
            @if (error()) {
              <div class="alert alert-danger">{{ error() }}</div>
            }

            <form [formGroup]="form" (ngSubmit)="guardar()" novalidate class="row g-3">
              <div class="col-12 col-md-6">
                <label class="form-label" for="nombre">Nombre *</label>
                <input id="nombre" class="form-control" formControlName="nombre" [class.is-invalid]="inv('nombre')" />
                <div class="invalid-feedback">Escribe el nombre.</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="apellido">Apellido *</label>
                <input
                  id="apellido"
                  class="form-control"
                  formControlName="apellido"
                  [class.is-invalid]="inv('apellido')"
                />
                <div class="invalid-feedback">Escribe el apellido.</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="correo">Correo *</label>
                <input
                  id="correo"
                  type="email"
                  class="form-control"
                  formControlName="correo"
                  [class.is-invalid]="inv('correo')"
                />
                <div class="invalid-feedback">Escribe un correo válido.</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="telefono">Teléfono</label>
                <input
                  id="telefono"
                  type="tel"
                  class="form-control"
                  formControlName="telefono"
                  [class.is-invalid]="inv('telefono')"
                />
                <div class="invalid-feedback">Usa de 10 dígitos.</div>
              </div>
              <div class="col-12">
                <label class="form-label" for="direccion">Dirección</label>
                <input id="direccion" class="form-control" formControlName="direccion" />
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="puesto">Puesto</label>
                <input id="puesto" class="form-control" formControlName="puesto" />
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="desempeno">Desempeño (0 a 100)</label>
                <input
                  id="desempeno"
                  type="number"
                  min="0"
                  max="100"
                  class="form-control"
                  formControlName="desempeno"
                  [class.is-invalid]="inv('desempeno')"
                />
                <div class="invalid-feedback">Usa un número de 0 a 100.</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="rol">Rol *</label>
                <select id="rol" class="form-select" formControlName="rol">
                  @for (r of roles; track r) {
                    <option [value]="r">{{ r }}</option>
                  }
                </select>
              </div>

              <div class="col-12">
                @if (mfeListo()) {
                  <mfe-empresa
                    [empresa]="form.value.empresa"
                    [empresas]="empresas()"
                    (empresaChange)="form.patchValue({ empresa: $any($event).detail })"
                  ></mfe-empresa>
                } @else if (mfeError()) {
                  <label class="form-label" for="empresa">Empresa</label>
                  <input id="empresa" class="form-control" formControlName="empresa" />
                  <div class="form-text text-warning">El selector de empresa no cargó; usa este campo.</div>
                } @else {
                  <div class="text-muted">Cargando selector de empresa…</div>
                }
              </div>

              <div class="col-12 d-flex gap-2 justify-content-end mt-4">
                <a class="btn btn-outline-secondary rounded-pill px-4" routerLink="/clientes">Cancelar</a>
                <button class="btn btn-verde rounded-pill px-4" type="submit" [disabled]="guardando()">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FormularioComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(ClientesService);
  private router = inject(Router);
  private mfe = inject(MfeLoaderService);
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  roles = ROLES;
  empresas = signal<string[]>([]);
  mfeListo = signal(false);
  mfeError = signal(false);
  guardando = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    telefono: ['', Validators.pattern(/^$|^\d{10}$/)],
    direccion: [''],
    puesto: [''],
    rol: ['Operador', Validators.required],
    desempeno: [0, [Validators.min(0), Validators.max(100)]],
    empresa: ['']
  });

  ngOnInit() {
    this.svc.empresas().subscribe((e) => this.empresas.set(e));
    const listo = () => this.mfeListo.set(true);
    const falla = () => this.mfeError.set(true);
    if (this.id) {
      this.svc.obtener(this.id).subscribe({
        next: (c) => {
          this.form.patchValue(c);
          this.mfe.cargar().then(listo, falla);
        },
        error: () => this.router.navigate(['/clientes'])
      });
    } else {
      this.mfe.cargar().then(listo, falla);
    }
  }

  inv(c: string) {
    const ctl = this.form.get(c);
    return !!ctl && ctl.invalid && (ctl.touched || ctl.dirty);
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const datos = this.form.getRawValue();
    const op = this.id ? this.svc.actualizar(this.id, datos) : this.svc.crear(datos);
    op.subscribe({
      next: () => this.router.navigate(['/clientes']),
      error: () => {
        this.error.set('No se pudo guardar.');
        this.guardando.set(false);
      }
    });
  }
}
