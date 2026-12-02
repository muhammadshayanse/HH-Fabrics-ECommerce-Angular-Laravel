import { Pipe, PipeTransform } from "@angular/core";
@Pipe({ name: "rs" })
export class RsCurrency implements PipeTransform {
 transform(v: number | null | undefined): string {
 return "Rs. " + (v ?? 0).toLocaleString("en-PK");
 }
}
