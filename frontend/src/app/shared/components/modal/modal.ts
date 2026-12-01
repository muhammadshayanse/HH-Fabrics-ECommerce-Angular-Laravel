import { Component, HostListener, effect, inject, input, model } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
})
export class Modal {
  open = model(false);
  title = input.required<string>();
  private doc = inject(DOCUMENT);
  constructor() {
    effect(() => { this.doc.body.style.overflow = this.open() ? 'hidden' : ''; });
  }
  @HostListener('document:keydown.escape') esc() { if (this.open()) this.open.set(false); }
}
