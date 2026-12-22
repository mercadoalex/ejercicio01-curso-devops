import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { API_URL, leerApiUrl } from './app/core/api-url';

// Primero se lee config.json (URL de la API) y luego arranca Angular.
leerApiUrl()
  .then((apiUrl) =>
    bootstrapApplication(AppComponent, {
      ...appConfig,
      providers: [...appConfig.providers, { provide: API_URL, useValue: apiUrl }]
    })
  )
  .catch((err) => console.error(err));
