import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-account-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
<div class="max-w-[1200px] mx-auto w-full px-page-margin lg:px-gutter-xl py-gutter-xl grid lg:grid-cols-[260px_1fr] gap-gutter-xl items-start">
  <aside aria-label="Account navigation" class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex lg:flex-col overflow-x-auto">
    @for (l of links; track l.to) {
      <a [routerLink]="l.to" routerLinkActive="bg-light-secondary-container font-semibold" [routerLinkActiveOptions]="{ exact: l.exact }"
        class="flex items-center justify-between gap-gutter-md min-h-[48px] px-gutter-lg font-label text-label-lg whitespace-nowrap border-b border-light-outline-variant last:border-b-0">
        <span>{{ l.label }}</span><span class="material-symbols-outlined text-[18px] hidden lg:inline">chevron_right</span>
      </a>
    }
    <button type="button" (click)="signOut()" class="flex items-center gap-gutter-sm min-h-[48px] px-gutter-lg font-label text-label-lg text-error whitespace-nowrap">
      <span class="material-symbols-outlined text-[20px]">logout</span><span>Sign Out</span>
    </button>
  </aside>
  <section class="min-w-0"><router-outlet /></section>
</div>`,
})
export class AccountLayout {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  links = [
    { to: '/account', label: 'Overview', exact: true },
    { to: '/account/orders', label: 'My Orders', exact: false },
    { to: '/account/addresses', label: 'Saved Addresses', exact: false },
    { to: '/account/wishlist', label: 'Wishlist', exact: false },
    { to: '/account/profile', label: 'Profile Settings', exact: false },
  ];
  signOut() { this.auth.logout(); this.toast.success('You have been signed out.'); this.router.navigateByUrl('/'); }
}

