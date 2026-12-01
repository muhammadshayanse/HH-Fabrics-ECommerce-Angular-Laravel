import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  template: `<div class="animate-pulse bg-light-surface-container rounded-sm" [class]="h() + ' ' + w()" aria-hidden="true"></div>`,
})
export class Skeleton {
  h = input('h-4');
  w = input('w-full');
}
