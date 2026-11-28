import { signal } from '@angular/core';

/** Open/closed state of a page's burger menu. */
export class MenuState {
  readonly isOpen = signal(false);

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }
}
