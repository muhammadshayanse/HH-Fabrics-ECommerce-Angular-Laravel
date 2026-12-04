import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-reset',
  imports: [RouterLink],
  template: `
<div class="max-w-[480px] mx-auto w-full px-page-margin py-section">
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg">
    <div class="flex flex-col gap-1">
      <h1 class="font-headline text-headline-md">Forgot password?</h1>
      <p class="font-body text-body-sm text-light-on-surface-variant">Enter your phone or email and we will help you reset it.</p>
    </div>
    <form (submit)="go($event, f)" #f class="flex flex-col gap-gutter-md">
      <input name="identifier" required placeholder="Phone or Email" aria-label="Phone or Email" class="min-h-[48px] w-full px-4 rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md focus:outline-none focus:border-light-primary">
      <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container">Send reset link</button>
    </form>
    @if (sent()) {
      <p class="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md">Automatic reset emails will work once our store is live. For now, message us on WhatsApp and we will reset it for you.</p>
    }
    <a routerLink="/sign-in" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Back to sign in</a>
  </div>
</div>`,
})
export class ForgotReset {
  sent = signal(false);
  go(e: Event, f: HTMLFormElement) { e.preventDefault(); if (f.reportValidity()) this.sent.set(true); }
}
