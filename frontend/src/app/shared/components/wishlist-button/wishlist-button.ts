import { Component, computed, inject, input } from '@angular/core';
import { WishlistService } from '../../../core/services/wishlist';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-wishlist-button',
  template: `
<button type="button" (click)="toggle($event)" [attr.aria-pressed]="on()" [attr.aria-label]="on() ? 'Remove from wishlist' : 'Add to wishlist'"
  class="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface/90 border border-light-outline-variant text-light-primary hover:bg-light-secondary-container">
  <span class="material-symbols-outlined" [style.font-variation-settings]="fill()">favorite</span>
</button>`,
})
export class WishlistButton {
  slug = input.required<string>();
  private wl = inject(WishlistService);
  private toast = inject(ToastService);
  on = computed(() => this.wl.slugs().includes(this.slug()));
  fill = computed(() => (this.on() ? "'FILL' 1" : "'FILL' 0"));
  toggle(e: Event) {
    e.preventDefault(); e.stopPropagation();
    const was = this.on();
    this.wl.toggle(this.slug());
    this.toast.success(was ? 'Removed from wishlist.' : 'Saved to wishlist.');
  }
}
