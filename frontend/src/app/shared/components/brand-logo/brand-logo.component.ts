import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a routerLink="/" class="inline-flex items-center" aria-label="HH Fabrics home">
      <span class="font-serif tracking-wide text-current" [style.font-size.px]="height * 0.55">HH Fabrics</span>
    </a>
  `,
})
export class BrandLogoComponent {
  @Input() height = 44;
}

