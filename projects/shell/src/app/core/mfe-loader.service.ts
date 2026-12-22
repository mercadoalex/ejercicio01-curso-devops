import { Injectable } from '@angular/core';

/** Carga el microfrontend <mfe-empresa> una sola vez, bajo demanda. */
@Injectable({ providedIn: 'root' })
export class MfeLoaderService {
  private promesa?: Promise<void>;

  cargar(): Promise<void> {
    if (!this.promesa) {
      this.promesa = new Promise<void>((resolve, reject) => {
        const s = document.createElement('script');
        s.type = 'module';
        s.src = '/mfe/main.js';
        s.onload = () => customElements.whenDefined('mfe-empresa').then(() => resolve());
        s.onerror = () => {
          this.promesa = undefined;
          reject(new Error('No se pudo cargar el microfrontend'));
        };
        document.head.appendChild(s);
      });
    }
    return this.promesa;
  }
}
