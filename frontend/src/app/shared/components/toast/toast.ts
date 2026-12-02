import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.html',
})
export class Toast { toast = inject(ToastService); }
