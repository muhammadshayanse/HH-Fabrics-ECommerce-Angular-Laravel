import { Component, input } from '@angular/core';
import { RsCurrency } from '../../pipes/rs-currency';

@Component({
  selector: 'app-price',
  imports: [RsCurrency],
  template: `<span class="font-label text-label-lg text-light-on-surface tabular-nums">{{ value() | rs }}@if (suffix()) { <span class="font-body text-body-sm text-light-on-surface-variant">{{ suffix() }}</span> }</span>`,
})
export class Price {
  value = input.required<number>();
  suffix = input('');
}
