import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { tokenInterceptor } from './core/interceptors/token';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, TitleStrategy } from '@angular/router';
import { HhTitleStrategy } from './core/services/seo';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), { provide: TitleStrategy, useClass: HhTitleStrategy }, provideHttpClient(withFetch(), withInterceptors([tokenInterceptor])), provideClientHydration()
  ]
};

