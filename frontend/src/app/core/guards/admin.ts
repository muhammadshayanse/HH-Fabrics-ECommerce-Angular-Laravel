import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth';

export const adminGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true; // server par render hone dein, browser par check hoga
  return inject(AdminAuthService).isAdmin() ? true : inject(Router).createUrlTree(['/admin/login']);
};