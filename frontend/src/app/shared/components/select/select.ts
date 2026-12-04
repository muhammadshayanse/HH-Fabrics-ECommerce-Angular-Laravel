import { Component, ElementRef, HostListener, computed, inject, input, output, signal } from '@angular/core';

export interface SelectOption { value: string; label: string; }

@Component({
  selector: 'app-select',
  template: `
<div class="relative inline-block">
  <button type="button" (click)="toggle()" (keydown)="onKey($event)"
    aria-haspopup="listbox" [attr.aria-expanded]="open()" [attr.aria-label]="label()"
    class="inline-flex items-center justify-between gap-gutter-sm min-h-[48px] min-w-[220px] pl-5 pr-3 rounded-full border bg-light-surface-container-lowest font-label text-label-lg text-light-on-surface shadow-sm transition-all duration-200 hover:border-taupe-gold hover:shadow-md"
    [class]="open() ? 'border-taupe-gold ring-1 ring-taupe-gold/60' : 'border-light-outline-variant'">
    <span class="flex items-center gap-2 truncate">
      <span class="material-symbols-outlined text-[18px] text-taupe-gold">swap_vert</span>
      <span class="truncate">{{ current()?.label }}</span>
    </span>
    <span class="material-symbols-outlined text-[20px] text-light-secondary transition-transform duration-300" [class.rotate-180]="open()">expand_more</span>
  </button>

  <ul role="listbox" tabindex="-1" [attr.aria-label]="label()"
    class="absolute left-0 z-40 mt-2 min-w-full w-max max-w-[90vw] origin-top overflow-hidden rounded-lg border border-taupe-gold/50 bg-light-surface-container-lowest p-1.5 shadow-[0_12px_32px_rgba(59,47,42,0.18)] transition-all duration-200 ease-out"
    [class]="open() ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'">
    @for (o of options(); track o.value; let i = $index) {
      <li role="option" [attr.aria-selected]="o.value === value()" (click)="pick(o.value)" (mouseenter)="active.set(i)"
        class="flex items-center justify-between gap-gutter-md cursor-pointer rounded-md px-4 min-h-[44px] font-label text-label-md transition-colors duration-150"
        [class]="(i === active() ? 'bg-light-secondary-container ' : '') + (o.value === value() ? 'text-light-primary font-semibold' : 'text-light-on-surface')">
        <span>{{ o.label }}</span>
        @if (o.value === value()) { <span class="material-symbols-outlined text-[18px] text-taupe-gold">check</span> }
      </li>
    }
  </ul>
</div>`,
})
export class Select {
  options = input.required<SelectOption[]>();
  value = input('');
  label = input('Select');
  valueChange = output<string>();

  open = signal(false);
  active = signal(0);
  private host = inject(ElementRef);

  current = computed(() => this.options().find(o => o.value === this.value()) ?? this.options()[0]);

  toggle() { if (this.open()) { this.open.set(false); } else { this.openIt(); } }
  openIt() {
    const i = this.options().findIndex(o => o.value === this.value());
    this.active.set(i < 0 ? 0 : i);
    this.open.set(true);
  }
  pick(v: string) { this.valueChange.emit(v); this.open.set(false); }

  onKey(e: KeyboardEvent) {
    const n = this.options().length;
    if (e.key === 'Escape') { this.open.set(false); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.open()) { this.openIt(); }
      else { this.active.update(i => (e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n)); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!this.open()) { this.openIt(); } else { this.pick(this.options()[this.active()].value); }
    } else if (e.key === 'Tab') { this.open.set(false); }
  }

  @HostListener('document:click', ['$event'])
  onDoc(e: Event) {
    if (!this.host.nativeElement.contains(e.target)) { this.open.set(false); }
  }
}