import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-quantity-stepper',
  templateUrl: './quantity-stepper.html',
})
export class QuantityStepper {
  value = model(1);
  min = input(1);
  max = input(99);
  dec() { if (this.value() > this.min()) this.value.update(v => v - 1); }
  inc() { if (this.value() < this.max()) this.value.update(v => v + 1); }
}
