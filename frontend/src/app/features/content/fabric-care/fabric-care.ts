import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-fabric-care',
  imports: [RouterLink],
  template: `
<div class="max-w-[800px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Help</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Fabric care</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">Always check the care label first. These general tips help most unstitched fabrics last longer:</p>
  <ul class="list-disc pl-6 flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
    <li>Wash a small piece first to check colour fastness.</li>
    <li>Wash dark and bright colours separately in cool water.</li>
    <li>Avoid direct sunlight when drying.</li>
    <li>Iron on a moderate setting, on the reverse side.</li>
    <li>Let your tailor wash or steam the fabric before cutting if needed.</li>
  </ul>
  <a routerLink="/shop" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Continue shopping</a>
</div>`,
})
export class FabricCare {}
