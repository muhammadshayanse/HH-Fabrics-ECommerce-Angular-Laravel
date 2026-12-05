import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../../core/services/admin-auth';

@Component({
  selector: 'app-admin-login',
  imports: [RouterLink],
  template: `
<div class="min-h-screen w-full flex flex-col bg-light-surface">
  <header class="px-gutter-lg lg:px-gutter-xl pt-gutter-lg flex items-center justify-between">
    <a routerLink="/" class="flex items-center gap-gutter-sm" aria-label="HH Fabrics store">
      <img src="/logo-mark.webp" alt="" width="56" height="40" class="block w-14 h-10 rounded-sm object-cover border-2 border-taupe-gold/60 shadow-sm">
      <span>
        <span class="font-headline text-title-lg text-light-on-surface leading-none block">HH Fabrics</span>
        <span class="font-label text-label-sm uppercase text-light-secondary mt-0.5 block">Admin Portal</span>
      </span>
    </a>
    <a routerLink="/" class="min-h-[40px] px-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary font-label text-label-md inline-flex items-center gap-1 transition-colors">
      <span class="material-symbols-outlined text-[18px]">storefront</span><span>Store</span>
    </a>
  </header>

  <main class="flex-1 flex items-center">
    <div class="max-w-[480px] mx-auto w-full px-page-margin pt-gutter-xl pb-section">
      <div class="relative bg-light-surface-container-lowest border border-light-outline-variant rounded px-gutter-xl pb-gutter-xl pt-14 mt-10 flex flex-col gap-gutter-lg">
        <div class="absolute -top-9 left-1/2 -translate-x-1/2 w-24 h-[68px] rounded-sm bg-light-surface border-2 border-taupe-gold/60 shadow-sm overflow-hidden">
          <img src="/logo-mark.webp" width="96" height="68" alt="HH Fabrics" class="block w-full h-full object-cover">
        </div>
        <div class="text-center flex flex-col gap-1">
          <span class="font-label text-label-sm uppercase text-light-secondary">Admin Portal</span>
          <h1 class="font-headline text-headline-md">Welcome back</h1>
          <p class="font-body text-body-sm text-light-on-surface-variant">Sign in to manage orders, products and content.</p>
        </div>

        @if (error()) {
          <div role="alert" class="rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ error() }}</div>
        }

        <form (submit)="submit($event, f)" #f class="flex flex-col gap-gutter-md">
          <div [class]="row"><span class="material-symbols-outlined text-light-on-surface-variant">mail</span>
            <input name="email" type="email" required autocomplete="username" placeholder="Email Address" aria-label="Email Address" [class]="field"></div>
          <div [class]="row"><span class="material-symbols-outlined text-light-on-surface-variant">lock</span>
            <input name="password" [type]="showPw() ? 'text' : 'password'" required autocomplete="current-password" placeholder="Password" aria-label="Password" [class]="field">
            <button type="button" (click)="showPw.set(!showPw())" aria-label="Show or hide password" class="text-light-on-surface-variant inline-flex items-center justify-center self-center"><span class="material-symbols-outlined block leading-none">{{ showPw() ? 'visibility_off' : 'visibility' }}</span></button></div>
          <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container">Sign In</button>
        </form>

        <div class="text-center flex flex-col gap-gutter-sm">
          <p class="font-body text-body-sm text-light-on-surface-variant">Admin accounts are created by the store owner.</p>
          <a routerLink="/" class="font-label text-label-md text-light-secondary underline underline-offset-4">Back to store</a>
        </div>
      </div>
    </div>
  </main>
</div>`,
})
export class AdminLogin {
  private auth = inject(AdminAuthService);
  private router = inject(Router);
  error = signal('');
  showPw = signal(false);
  field = 'w-full min-h-[48px] bg-transparent font-body text-body-md focus:outline-none';
  row = 'flex items-center gap-gutter-sm px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest focus-within:border-light-primary';

  constructor() {
    if (this.auth.isAdmin()) this.router.navigate(['/admin']);
  }

  private busy = false;
  async submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity() || this.busy) return;
    this.busy = true;
    const d = new FormData(f);
    const err = await this.auth.login(String(d.get('email')), String(d.get('password')));
    this.busy = false;
    if (err) { this.error.set(err); return; }
    this.router.navigate(['/admin']);
  }
}