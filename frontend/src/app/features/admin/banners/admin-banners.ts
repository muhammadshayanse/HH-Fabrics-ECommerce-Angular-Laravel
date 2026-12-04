import { Component, inject, signal } from '@angular/core';
import { AdminOps, Banner } from '../../../core/services/admin-ops';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';

@Component({
  selector: 'app-admin-banners',
  imports: [AdminPageHeader, ConfirmDialog],
  template: `
<app-admin-page-header title="Banners &amp; homepage" eyebrow="Website content" subtitle="Order here is the order shown on the homepage. The first visible hero banner with an image is used on the home page." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'" role="status">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

<div class="grid lg:grid-cols-3 gap-gutter-lg">
  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">{{ editId() ? 'Edit banner' : 'New banner' }}</h2>
    <div><label [class]="lbl">Title</label><input type="text" [value]="title()" (input)="title.set($any($event.target).value)" [class]="inp"></div>
    <div><label [class]="lbl">Subtitle</label><input type="text" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" [class]="inp"></div>
    <div class="grid grid-cols-2 gap-gutter-sm">
      <div><label [class]="lbl">Button text</label><input type="text" [value]="cta()" (input)="cta.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Slot</label>
        <select (change)="slot.set($any($event.target).value)" [class]="inp"><option value="hero" [selected]="slot() === 'hero'">Hero</option><option value="strip" [selected]="slot() === 'strip'">Top strip</option></select></div>
    </div>
    <div><label [class]="lbl">Button link</label><input type="text" [value]="link()" (input)="link.set($any($event.target).value)" placeholder="/shop/wash-and-wear" [class]="inp"></div>

    @if (slot() === 'hero') {
      <div class="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
        <label [class]="lbl">Hero image</label>
        @if (image()) {
          <div class="rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <img [src]="image()" [alt]="imageAlt() || 'Banner preview'" class="block w-full h-36 object-cover">
          </div>
        }
        <div class="flex gap-gutter-sm">
          <button type="button" class="abtn" (click)="file.click()"><span class="material-symbols-outlined">upload</span>{{ image() ? 'Replace image' : 'Upload image' }}</button>
          @if (image()) { <button type="button" class="abtn abtn-danger" (click)="image.set('')">Remove</button> }
        </div>
        <input #file type="file" accept="image/jpeg,image/png,image/webp" class="hidden" (change)="onFile($event)">
        <input type="text" [value]="image().startsWith('data:') ? '' : image()" (input)="image.set($any($event.target).value)"
          placeholder="Or paste an image link (https://...)" aria-label="Image link" [class]="inp">
        <input type="text" [value]="imageAlt()" (input)="imageAlt.set($any($event.target).value)"
          placeholder="Describe the image (alt text)" aria-label="Image alt text" [class]="inp">
        <p class="font-body text-body-sm text-light-on-surface-variant">Best size 1920 x 800 (wide). JPG, PNG or WebP, up to 5 MB. Uploads are resized automatically. While the site runs on mock data, uploads stay in this browser only.</p>
      </div>
    }

    <div class="flex gap-gutter-sm">
      <button type="button" (click)="save()" class="abtn abtn-primary h-11 flex-1">{{ editId() ? 'Save changes' : 'Add banner' }}</button>
      @if (editId()) { <button type="button" (click)="reset()" class="abtn h-11">Cancel</button> }
    </div>
  </section>

  <div class="lg:col-span-2 flex flex-col gap-gutter-md">
    @for (b of ops.banners(); track b.id; let i = $index; let last = $last) {
      <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-wrap items-center gap-gutter-md" [class.opacity-60]="!b.active">
        <div class="flex flex-col">
          <button type="button" aria-label="Move up" [disabled]="i === 0" (click)="ops.moveBanner(b.id, -1)" class="disabled:opacity-30"><span class="material-symbols-outlined">keyboard_arrow_up</span></button>
          <button type="button" aria-label="Move down" [disabled]="last" (click)="ops.moveBanner(b.id, 1)" class="disabled:opacity-30"><span class="material-symbols-outlined">keyboard_arrow_down</span></button>
        </div>
        @if (b.image) { <img [src]="b.image" [alt]="b.imageAlt || ''" class="w-24 h-14 object-cover rounded-sm border border-light-outline-variant shrink-0"> }
        <div class="flex-1 min-w-[180px]">
          <span class="font-label text-label-md block">{{ b.title }}</span>
          <span class="font-body text-body-sm text-light-on-surface-variant">{{ b.subtitle || 'No subtitle' }}</span>
          <span class="block mt-1"><span class="px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm uppercase">{{ b.slot }}</span>
            <span class="ml-gutter-sm font-body text-body-sm text-light-on-surface-variant">{{ b.link || 'No link' }}</span></span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" (click)="ops.toggleBanner(b.id)" class="abtn" [class.abtn-success]="!b.active">{{ b.active ? 'Hide' : 'Show' }}</button>
          <button type="button" (click)="edit(b)" class="abtn"><span class="material-symbols-outlined">edit</span>Edit</button>
          <button type="button" (click)="ask(b)" class="abtn abtn-danger">Delete</button>
        </div>
      </div>
    }
  </div>
</div>

<app-confirm-dialog [(open)]="dlg" title="Delete banner?" [message]="'Delete ' + target()?.title + '?'" confirmLabel="Delete" [danger]="true" (confirmed)="remove()" />`,
})
export class AdminBanners {
  ops = inject(AdminOps);
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  title = signal(''); subtitle = signal(''); cta = signal(''); link = signal(''); slot = signal<'hero' | 'strip'>('hero');
  image = signal(''); imageAlt = signal('');
  editId = signal<number | null>(null);
  notice = signal(''); isError = signal(false);
  dlg = signal(false); target = signal<Banner | null>(null);

  private say(msg: string, err: boolean) { this.isError.set(err); this.notice.set(msg); }

  reset() {
    this.editId.set(null); this.title.set(''); this.subtitle.set(''); this.cta.set(''); this.link.set(''); this.slot.set('hero');
    this.image.set(''); this.imageAlt.set('');
  }
  edit(b: Banner) {
    this.editId.set(b.id); this.title.set(b.title); this.subtitle.set(b.subtitle); this.cta.set(b.cta); this.link.set(b.link); this.slot.set(b.slot);
    this.image.set(b.image ?? ''); this.imageAlt.set(b.imageAlt ?? '');
  }

  async onFile(ev: Event) {
    const el = ev.target as HTMLInputElement;
    const f = el.files?.[0];
    el.value = '';
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { this.say('Only JPG, PNG or WebP images are allowed.', true); return; }
    if (f.size > 5 * 1024 * 1024) { this.say('This image is larger than 5 MB. Choose a smaller one.', true); return; }
    try {
      this.image.set(await this.shrink(f));
      this.say('Image ready. Press Save to apply it.', false);
    } catch { this.say('Could not read this image. Try another file.', true); }
  }

  private shrink(f: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1800 / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d');
        if (!x) { URL.revokeObjectURL(url); reject(new Error('canvas')); return; }
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/webp', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }

  save() {
    const img = this.slot() === 'hero' ? this.image().trim() : '';
    if (img && !/^(\/(?!\/)|https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(img)) {
      this.say('Image link must start with https:// (or / for a file on this site).', true); return;
    }
    const err = this.ops.saveBanner({
      title: this.title(), subtitle: this.subtitle(), cta: this.cta(), link: this.link(), slot: this.slot(),
      image: img, imageAlt: img ? this.imageAlt().trim() : '',
    }, this.editId());
    this.say(err ?? 'Banner saved.', !!err);
    if (!err) this.reset();
  }
  ask(b: Banner) { this.target.set(b); this.dlg.set(true); }
  remove() { const b = this.target(); if (b) { this.ops.removeBanner(b.id); this.say('Banner deleted.', false); } }
}