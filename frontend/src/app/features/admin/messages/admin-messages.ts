import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminInboxApi, MsgStatus, SupportMessage } from '../../../core/services/admin-inbox-api';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-messages',
  imports: [AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header title="Messages" eyebrow="Support" [subtitle]="ops.newMessages() + ' new'" />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

<div class="flex flex-col gap-gutter-lg">
  @for (m of list(); track m.kind + m.id) {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
      <div class="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-lg">{{ m.subject }}</span>
          <p class="font-body text-body-sm text-light-on-surface-variant">{{ m.name }} &middot; {{ m.phone }}@if (m.email) { &middot; {{ m.email }} }</p>
        </div>
        <div class="text-right"><span class="font-body text-body-sm text-light-on-surface-variant block">{{ fdate(m.createdAt) }}</span>
          <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="cls(m.status)">{{ m.status }}</span></div>
      </div>
      <p class="font-body text-body-md mt-gutter-md">{{ m.message }}</p>
      @if (m.kind === 'swatch') {
        <p class="font-body text-body-sm mt-gutter-sm"><span class="font-label text-label-sm uppercase text-light-on-surface-variant">Fabric:</span> {{ m.fabric }}<br>
          <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Send to:</span> {{ m.address }}</p>
      }
      <div class="mt-gutter-md">
        <label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">{{ m.kind === 'swatch' ? 'Dispatch note' : 'Reply sent' }}</label>
        <input type="text" [value]="draft(m)" (input)="setDraft(m, $any($event.target).value)" placeholder="What did you tell the customer?"
          class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
      </div>
      <div class="flex gap-gutter-sm mt-gutter-md">
        @if (m.status === 'new') { <button type="button" (click)="replied(m)" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">{{ m.kind === 'swatch' ? 'Mark as sent' : 'Mark as replied' }}</button> }
        @if (m.status !== 'closed') { <button type="button" (click)="setStatus(m, 'closed')" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Close</button> }
        @else { <button type="button" (click)="setStatus(m, 'new')" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Reopen</button> }
      </div>
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No messages here.</p>
  }
</div>`,
})
export class AdminMessages {
  ops = inject(AdminInboxApi);
  fdate = fdate;
  tabs: AdminTab[] = [{ key: 'contact', label: 'Contact messages' }, { key: 'swatch', label: 'Swatch requests' }];
  tab = signal('contact');
  notice = signal(''); isError = signal(false);
  drafts = signal<Record<string, string>>({});

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.ops.loadMessages().then(() => { if (this.ops.error()) this.say(this.ops.error(), true); });
    }
  }

  list = computed(() => this.ops.messages().filter(m => m.kind === this.tab()));
  cls(s: string) { return s === 'new' ? 'bg-taupe-gold/40 text-light-primary' : s === 'replied' ? 'bg-success/20 text-success' : 'bg-light-surface-container text-light-on-surface-variant'; }

  private key(m: SupportMessage) { return m.kind + '-' + m.id; }
  private say(msg: string, err: boolean) { this.isError.set(err); this.notice.set(msg); }
  draft(m: SupportMessage) { return this.drafts()[this.key(m)] ?? m.reply; }
  setDraft(m: SupportMessage, v: string) { this.drafts.update(d => ({ ...d, [this.key(m)]: v })); }

  async replied(m: SupportMessage) {
    const reply = this.draft(m).trim();
    if (!reply) { this.say('Write what you replied or sent before marking it done.', true); return; }
    const err = await this.ops.updateMessage(m, { reply, status: 'replied' });
    if (!err) this.drafts.update(d => { const c = { ...d }; delete c[this.key(m)]; return c; });
    this.say(err ?? 'Marked as done.', !!err);
  }
  async setStatus(m: SupportMessage, status: MsgStatus) {
    const err = await this.ops.updateMessage(m, { status });
    this.say(err ?? 'Message updated.', !!err);
  }
}