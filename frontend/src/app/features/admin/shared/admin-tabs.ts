import { Component, effect, inject, input, model } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

export interface AdminTab { key: string; label: string; }

@Component({
  selector: 'app-admin-tabs',
  template: `
<div class="flex gap-1 border-b border-light-outline-variant mb-gutter-xl overflow-x-auto admin-scroll" role="tablist">
  @for (t of tabs(); track t.key) {
    <button type="button" role="tab" [attr.aria-selected]="value() === t.key" (click)="select(t.key)"
      class="px-gutter-lg h-11 shrink-0 font-label text-label-md border-b-2 -mb-px transition-colors"
      [class.border-light-primary]="value() === t.key" [class.text-light-primary]="value() === t.key"
      [class.border-transparent]="value() !== t.key" [class.text-light-on-surface-variant]="value() !== t.key">{{ t.label }}</button>
  }
</div>`,
})
export class AdminTabs {
  tabs = input.required<AdminTab[]>();
  value = model('');
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private q = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  constructor() {
    effect(() => {
      const t = this.q().get('tab');
      const first = this.tabs()[0]?.key ?? '';
      this.value.set(t && this.tabs().some(x => x.key === t) ? t : first);
    });
  }

  select(key: string) {
    const first = this.tabs()[0]?.key;
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: key === first ? null : key }, queryParamsHandling: 'merge' });
  }
}