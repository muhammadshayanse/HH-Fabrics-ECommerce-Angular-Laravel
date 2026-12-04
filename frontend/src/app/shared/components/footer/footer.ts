import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
})
export class Footer {
  site = SITE;
  year = new Date().getFullYear();
  wa = 'https://wa.me/' + SITE.whatsappNumber;
}
