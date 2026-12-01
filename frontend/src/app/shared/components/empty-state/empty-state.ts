import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink],
  templateUrl: './empty-state.html',
})
export class EmptyState {
  icon = input('inventory_2');
  title = input.required<string>();
  message = input('');
  ctaLabel = input('');
  ctaLink = input('/shop');
}
