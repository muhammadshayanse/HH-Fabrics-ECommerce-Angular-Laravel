import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true; // server par render hone dein, browser par check hoga
  return inject(AuthService).isLoggedIn() ? true : inject(Router).createUrlTree(['/sign-in']);
};
