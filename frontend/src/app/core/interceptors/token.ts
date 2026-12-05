import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, throwError } from 'rxjs';
import { API } from '../services/catalog';
import { AuthService } from '../services/auth';

// Har API request par JSON header + Bearer token (browser par). Server 401 de to local login saaf.
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API.base)) return next(req);
  const injector = inject(Injector);
  const browser = isPlatformBrowser(inject(PLATFORM_ID));
  const headers: Record<string, string> = { Accept: 'application/json' };
  let hadToken = false;
  if (browser) {
    try {
      const token = localStorage.getItem('hh_token');
      if (token) { headers['Authorization'] = 'Bearer ' + token; hadToken = true; }
    } catch { /* storage band ho to bina token chalega */ }
  }
  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((e: unknown) => {
      if (browser && hadToken && e instanceof HttpErrorResponse && e.status === 401 && !/\/(login|register|admin\/login)$/.test(req.url)) {
        injector.get(AuthService).expire();
      }
      return throwError(() => e);
    }),
  );
};