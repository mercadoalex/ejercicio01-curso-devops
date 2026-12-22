import type { HttpInterceptorFn } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';

/** URL base de la API. Vacía = mismo servidor (desarrollo local con Express). */
export const API_URL = new InjectionToken<string>('API_URL', { factory: () => '' });

/** Lee config.json del sitio. En AWS lo genera Terraform con la URL de la Lambda. */
export async function leerApiUrl(): Promise<string> {
  try {
    const r = await fetch('config.json', { cache: 'no-store' });
    if (!r.ok) return '';
    const c = (await r.json()) as { apiUrl?: unknown };
    return typeof c.apiUrl === 'string' ? c.apiUrl.replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
}

/** Antepone la URL de la API a las peticiones que empiezan con /api. */
export const apiUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(API_URL);
  return base && req.url.startsWith('/api') ? next(req.clone({ url: base + req.url })) : next(req);
};
