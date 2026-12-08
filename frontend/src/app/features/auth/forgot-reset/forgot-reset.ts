import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API } from '../../../core/services/catalog';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-forgot-reset',
  imports: [RouterLink],
  template: `
<div class="max-w-[480px] mx-auto w-full px-page-margin py-section">
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg">
    @if (resetMode) {
      <div class="flex flex-col gap-1">
        <h1 class="font-headline text-headline-md">Set a new password</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">For {{ email }}</p>
      </div>
      @if (error()) { <div role="alert" class="rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ error() }}</div> }
      <form (submit)="reset($event, rf)" #rf class="flex flex-col gap-gutter-md">
        <input name="password" type="password" required minlength="8" placeholder="New password (at least 8 characters)" aria-label="New password" class="min-h-[48px] w-full px-4 rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md focus:outline-none focus:border-light-primary">
        <input name="confirm" type="password" required minlength="8" placeholder="Confirm new password" aria-label="Confirm new password" class="min-h-[48px] w-full px-4 rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md focus:outline-none focus:border-light-primary">
        <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container">Update password</button>
      </form>
    } @else {
      <div class="flex flex-col gap-1">
        <h1 class="font-headline text-headline-md">Forgot password?</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">Enter your email and we will send you a reset link.</p>
      </div>
      <form (submit)="go($event, f)" #f class="flex flex-col gap-gutter-md">
        <input name="identifier" required placeholder="Email (or phone)" aria-label="Email or phone" class="min-h-[48px] w-full px-4 rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md focus:outline-none focus:border-light-primary">
        <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container">Send reset link</button>
      </form>
      @if (info()) {
        <p class="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md">{{ info() }}</p>
      }
    }
    <a routerLink="/sign-in" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Back to sign in</a>
  </div>
</div>`,
})
export class ForgotReset {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);
  private q = inject(ActivatedRoute).snapshot.queryParamMap;
  token = this.q.get('token') ?? '';
  email = this.q.get('email') ?? '';
  resetMode = !!(this.token && this.email);
  info = signal('');
  error = signal('');

  async go(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const id = String(new FormData(f).get('identifier')).trim();
    if (!id.includes('@')) {
      this.info.set('Please enter the email address of your account. If you signed up without one, message us on WhatsApp and we will reset it for you.');
      return;
    }
    try {
      await firstValueFrom(this.http.post(`${API.base}/forgot-password`, { email: id }));
    } catch { /* jaan bujh kar ek jaisa jawab: account hai ya nahi, yeh nahi batate */ }
    this.info.set('If an account exists for this email, a reset link has been sent.');
  }

  async reset(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    if (d.get('password') !== d.get('confirm')) { this.error.set('Passwords do not match.'); return; }
    try {
      await firstValueFrom(this.http.post(`${API.base}/reset-password`, { email: this.email, token: this.token, password: String(d.get('password')) }));
      this.toast.success('Password updated. Please sign in.');
      this.router.navigateByUrl('/sign-in');
    } catch (err) {
      this.error.set(err instanceof HttpErrorResponse && err.error?.message ? String(err.error.message) : 'This reset link is invalid or has expired.');
    }
  }
}