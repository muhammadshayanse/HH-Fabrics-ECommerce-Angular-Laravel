import { Injectable, signal } from '@angular/core';

export interface ToastMsg { id: number; text: string; kind: 'success' | 'error' | 'info'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  items = signal<ToastMsg[]>([]);
  private n = 0;
  show(text: string, kind: ToastMsg['kind'] = 'info', ms = 3500) {
    const id = ++this.n;
    this.items.update(l => [...l, { id, text, kind }]);
    setTimeout(() => this.dismiss(id), ms);
  }
  success(t: string) { this.show(t, 'success'); }
  error(t: string) { this.show(t, 'error'); }
  dismiss(id: number) { this.items.update(l => l.filter(x => x.id !== id)); }
}
