import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-profile',
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Profile Settings</h1></div>

  <form (submit)="saveProfile($event, pf)" #pf class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg">
    <h2 class="font-headline text-title-lg">Personal Details</h2>
    <div class="grid sm:grid-cols-2 gap-gutter-lg">
      <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Full Name</span>
        <input name="name" required [value]="auth.user()?.name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
      <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Phone / WhatsApp</span>
        <input name="phone" type="tel" required [value]="auth.user()?.phone" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
    </div>
    <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Email</span>
      <input name="email" type="email" required [value]="auth.user()?.email" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
    <button type="submit" class="min-h-[48px] w-fit px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Save Changes</button>
  </form>

  <form (submit)="savePw($event, pw)" #pw class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg">
    <h2 class="font-headline text-title-lg">Change Password</h2>
    @if (pwError()) { <div role="alert" class="rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ pwError() }}</div> }
    <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Current Password</span>
      <input name="current" type="password" required class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
    <div class="grid sm:grid-cols-2 gap-gutter-lg">
      <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">New Password</span>
        <input name="next" type="password" required minlength="8" placeholder="At least 8 characters" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
      <label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Confirm New Password</span>
        <input name="confirm" type="password" required minlength="8" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></label>
    </div>
    <button type="submit" class="min-h-[48px] w-fit px-8 rounded-sm border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-secondary-container">Update Password</button>
  </form>
</div>`,
})
export class Profile {
  auth = inject(AuthService);
  private toast = inject(ToastService);
  pwError = signal('');

  async saveProfile(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const err = await this.auth.updateProfile({ name: String(d.get('name')).trim(), email: String(d.get('email')).trim(), phone: String(d.get('phone')).trim() });
    if (err) { this.toast.error(err); return; }
    this.toast.success('Profile details updated.');
  }
  async savePw(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    if (d.get('next') !== d.get('confirm')) { this.pwError.set('New passwords do not match.'); return; }
    const err = await this.auth.changePassword(String(d.get('current')), String(d.get('next')));
    if (err) { this.pwError.set(err); return; }
    this.pwError.set('');
    f.reset();
    this.toast.success('Password updated.');
  }
}