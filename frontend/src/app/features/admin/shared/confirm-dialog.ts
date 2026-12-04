import { Component, input, model, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
@if (open()) {
  <div class="fixed inset-0 z-[60] flex items-center justify-center p-gutter-lg">
    <button type="button" aria-label="Close" class="absolute inset-0 bg-black/50" (click)="open.set(false)"></button>
    <div role="dialog" aria-modal="true" class="relative w-full max-w-md bg-light-surface-container-lowest rounded p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
      <h2 class="font-headline text-headline-md">{{ title() }}</h2>
      @if (message()) { <p class="font-body text-body-md text-light-on-surface-variant">{{ message() }}</p> }
      <div class="flex justify-end gap-gutter-sm pt-gutter-sm">
        <button type="button" (click)="open.set(false)" class="px-gutter-lg h-11 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Cancel</button>
        <button type="button" (click)="ok()" class="px-gutter-lg h-11 rounded-sm font-label text-label-md"
          [class.bg-error]="danger()" [class.text-on-error]="danger()" [class.bg-light-primary]="!danger()" [class.text-light-on-primary]="!danger()">{{ confirmLabel() }}</button>
      </div>
    </div>
  </div>
}`,
})
export class ConfirmDialog {
  open = model(false);
  title = input('Are you sure?');
  message = input('');
  confirmLabel = input('Confirm');
  danger = input(false);
  confirmed = output<void>();
  ok() { this.confirmed.emit(); this.open.set(false); }
}