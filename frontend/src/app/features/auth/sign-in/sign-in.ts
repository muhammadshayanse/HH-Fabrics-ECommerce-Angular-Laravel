import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-sign-in',
  imports: [RouterLink],
  templateUrl: './sign-in.html',
})
export class SignIn {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  mode = signal<'signin' | 'create'>('signin');
  showPw = signal(false);
  error = signal('');
  field = 'w-full min-h-[48px] bg-transparent font-body text-body-md focus:outline-none';
  row = 'flex items-center gap-gutter-sm px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest focus-within:border-light-primary';

  setMode(m: 'signin' | 'create') { this.mode.set(m); this.error.set(''); }

  signin(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const err = this.auth.login(String(d.get('identifier')), String(d.get('password')));
    if (err) { this.error.set(err); return; }
    this.toast.success('Welcome back.');
    this.router.navigateByUrl('/account');
  }
  create(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    if (d.get('password') !== d.get('confirm')) { this.error.set('Passwords do not match.'); return; }
    const err = this.auth.register(String(d.get('name')).trim(), String(d.get('email')).trim(), String(d.get('phone')).trim(), String(d.get('password')));
    if (err) { this.error.set(err); return; }
    this.toast.success('Account created.');
    this.router.navigateByUrl('/account');
  }
}
