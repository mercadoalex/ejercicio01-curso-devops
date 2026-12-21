import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold fs-3 marca" routerLink="/clientes">clientes<span>pro</span></a>
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menu"
          aria-controls="menu"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menu">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li class="nav-item">
              <a
                class="nav-link"
                routerLink="/clientes"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{ exact: true }"
                >Clientes</a
              >
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/ranking" routerLinkActive="active">Ranking</a>
            </li>
            <li class="nav-item">
              <a class="btn btn-verde rounded-pill px-4" routerLink="/clientes/nuevo"
                ><i class="bi bi-plus-lg"></i> Nuevo cliente</a
              >
            </li>
          </ul>
        </div>
      </div>
    </nav>
    <header class="hero text-white">
      <div class="container py-5">
        <h1 class="display-5 fw-bold mb-2">Tus clientes, siempre a la mano</h1>
        <p class="lead mb-0">Administra datos de contacto, puesto, rol y empresa en un solo lugar.</p>
      </div>
    </header>
    <main class="container py-4"><router-outlet /></main>
    <footer class="text-center text-muted small py-4 border-top">
      Ejercicio 01 · Curso DevOps · Angular + Bootstrap
    </footer>
  `
})
export class AppComponent {}
