import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clientes' },
  { path: 'ranking', loadComponent: () => import('./clientes/ranking.component').then((m) => m.RankingComponent) },
  { path: 'clientes', loadComponent: () => import('./clientes/lista.component').then((m) => m.ListaComponent) },
  {
    path: 'clientes/nuevo',
    loadComponent: () => import('./clientes/formulario.component').then((m) => m.FormularioComponent)
  },
  {
    path: 'clientes/:id',
    loadComponent: () => import('./clientes/formulario.component').then((m) => m.FormularioComponent)
  },
  { path: '**', redirectTo: 'clientes' }
];
