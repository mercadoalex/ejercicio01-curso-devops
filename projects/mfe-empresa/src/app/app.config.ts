import { ApplicationConfig, provideExperimentalZonelessChangeDetection } from '@angular/core';

// Sin zone.js: el shell ya trae el suyo y dos zonas chocan.
export const appConfig: ApplicationConfig = {
  providers: [provideExperimentalZonelessChangeDetection()]
};
