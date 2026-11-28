import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { SocialLink } from '../site.config';

/** Icon for a social network. Size it with the `--icon-size` CSS variable on a parent. */
@Component({
  selector: 'app-social-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @switch (name()) {
      @case ('facebook') {
        <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      }
      @case ('instagram') {
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          focusable="false"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      }
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    svg {
      width: var(--icon-size, 18px);
      height: var(--icon-size, 18px);
    }
  `,
})
export class SocialIcon {
  readonly name = input.required<SocialLink['icon']>();
}
