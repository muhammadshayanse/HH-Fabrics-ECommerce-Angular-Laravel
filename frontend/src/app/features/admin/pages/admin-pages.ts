import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminContentApi } from '../../../core/services/admin-content-api';
import { AdminPageHeader } from '../shared/page-header';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-pages',
  imports: [AdminPageHeader],
  template: `
<app-admin-page-header title="Pages &amp; policies" eyebrow="Website content" subtitle="Draft pages stay hidden from customers until you publish them." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

<div class="grid lg:grid-cols-3 gap-gutter-lg">
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden h-fit">
    @for (p of ops.pages(); track p.slug) {
      <button type="button" (click)="pick(p.slug)" class="w-full text-left px-gutter-lg py-gutter-md border-b border-light-outline-variant last:border-0 hover:bg-light-surface-container-low"
        [class.bg-light-surface-container-low]="sel() === p.slug">
        <span class="font-label text-label-md block">{{ p.title }}</span>
        <span class="font-body text-body-sm text-light-on-surface-variant">/policy/{{ p.slug }} &middot; {{ p.published ? 'Published' : 'Draft' }}</span>
      </button>
    }
  </div>

  <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    @if (sel()) {
      <div><label [class]="lbl">Title</label><input type="text" [value]="title()" (input)="title.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Content</label>
        <textarea rows="12" [value]="body()" (input)="body.set($any($event.target).value)" class="w-full px-gutter-md py-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></textarea></div>
      <label class="flex items-center gap-gutter-sm font-body text-body-md"><input type="checkbox" [checked]="pub()" (change)="pub.set($any($event.target).checked)"> Published (visible on the website)</label>
      <div class="flex items-center gap-gutter-md">
        <button type="button" (click)="save()" class="px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save page</button>
        <span class="font-body text-body-sm text-light-on-surface-variant">Last updated {{ fdate(updated()) }}</span>
      </div>
    }
  </section>
</div>`,
})
export class AdminPages {
  ops = inject(AdminContentApi);
  fdate = fdate;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  sel = signal(''); title = signal(''); body = signal(''); pub = signal(false); updated = signal('');
  notice = signal(''); isError = signal(false);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.ops.loadPages().then(() => {
        const f = this.ops.pages()[0]; if (f) this.pick(f.slug);
        if (this.ops.error()) { this.isError.set(true); this.notice.set(this.ops.error()); }
      });
    }
  }

  pick(slug: string) {
    const p = this.ops.pages().find(x => x.slug === slug); if (!p) return;
    this.sel.set(slug); this.title.set(p.title); this.body.set(p.body); this.pub.set(p.published); this.updated.set(p.updatedAt ?? '');
  }
  async save() {
    if (!this.title().trim() || !this.body().trim()) { this.isError.set(true); this.notice.set('Title and content cannot be empty.'); return; }
    const err = await this.ops.savePage(this.sel(), { title: this.title().trim(), body: this.body(), published: this.pub() });
    if (err) { this.isError.set(true); this.notice.set(err); return; }
    this.pick(this.sel()); this.isError.set(false); this.notice.set('Page saved.');
  }
}