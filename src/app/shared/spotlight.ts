import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Tracks the pointer over a button and exposes its position as the `--x` / `--y`
 * CSS variables (in %), used by the glowing "spotlight" hover effect on the CTA buttons.
 */
@Directive({
  selector: '[appSpotlight]',
  host: {
    '(mouseenter)': 'track($event)',
    '(mousemove)': 'track($event)',
  },
})
export class Spotlight {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected track(event: MouseEvent): void {
    const rect = this.element.getBoundingClientRect();
    this.element.style.setProperty('--x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    this.element.style.setProperty('--y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }
}
