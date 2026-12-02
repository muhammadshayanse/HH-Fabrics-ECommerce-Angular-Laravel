import { Component } from '@angular/core';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-whatsapp-button',
  templateUrl: './whatsapp-button.html',
})
export class WhatsappButton { link = 'https://wa.me/' + SITE.whatsappNumber; }
