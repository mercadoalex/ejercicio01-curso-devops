import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { appConfig } from './app/app.config';
import { EmpresaSelectorComponent } from './app/empresa-selector.component';

createApplication(appConfig)
  .then((app) => {
    if (!customElements.get('mfe-empresa')) {
      customElements.define(
        'mfe-empresa',
        createCustomElement(EmpresaSelectorComponent, { injector: app.injector })
      );
    }
  })
  .catch((err) => console.error(err));
