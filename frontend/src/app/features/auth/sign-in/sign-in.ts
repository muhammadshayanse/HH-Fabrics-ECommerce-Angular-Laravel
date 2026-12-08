import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
  private busy = false;
  mode = signal<'signin' | 'create'>(inject(ActivatedRoute).snapshot.data['mode'] === 'create' ? 'create' : 'signin');
  showPw = signal(false);
  error = signal('');
  field = 'w-full min-h-[48px] bg-transparent font-body text-body-md focus:outline-none';
  row = 'flex items-center gap-gutter-sm px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest focus-within:border-light-primary';

  setMode(m: 'signin' | 'create') { this.error.set(''); this.router.navigateByUrl(m === 'create' ? '/register' : '/sign-in'); }

  async signin(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity() || this.busy) return;
    this.busy = true;
    const d = new FormData(f);
    const err = await this.auth.login(String(d.get('identifier')), String(d.get('password')));
    this.busy = false;
    if (err) { this.error.set(err); return; }
    this.toast.success('Welcome back.');
    this.router.navigateByUrl('/account');
  }
  async create(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity() || this.busy) return;
    const d = new FormData(f);
    if (d.get('password') !== d.get('confirm')) { this.error.set('Passwords do not match.'); return; }
    this.busy = true;
    const err = await this.auth.register(String(d.get('name')).trim(), String(d.get('email')).trim(), String(d.get('phone')).trim(), String(d.get('password')));
    this.busy = false;
    if (err) { this.error.set(err); return; }
    this.toast.success('Account created.');
    this.router.navigateByUrl('/account');
  }
}