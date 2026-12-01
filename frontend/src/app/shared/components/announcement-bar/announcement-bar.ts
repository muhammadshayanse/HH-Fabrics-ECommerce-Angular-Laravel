import { Component } from '@angular/core';
import { RsCurrency } from '../../pipes/rs-currency';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-announcement-bar',
  imports: [RsCurrency],
  templateUrl: './announcement-bar.html',
})
export class AnnouncementBar { site = SITE; }
