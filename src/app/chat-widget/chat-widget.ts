import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CHATBOT_URL } from '../site.config';

/**
 * The chatbot iframe shown at the bottom-right of every page. The chatbot asks for more room
 * by posting 'chat-open' / 'chat-closed' to this window; messages from any other origin are ignored.
 * Rendered from App inside `@defer (on idle)`, so it never delays the first paint.
 */
@Component({
  selector: 'app-chat-widget',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:message)': 'onMessage($event)' },
  template: `
    <iframe
      class="chatbot-frame"
      [class.chatbot-frame--open]="isOpen()"
      [src]="src"
      title="SVD Pixel chat assistant"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
  `,
  styleUrl: './chat-widget.scss',
})
export class ChatWidget {
  protected readonly isOpen = signal(false);
  // CHATBOT_URL is a constant from site.config.ts, never user input.
  protected readonly src = inject(DomSanitizer).bypassSecurityTrustResourceUrl(CHATBOT_URL);
  private readonly chatbotOrigin = new URL(CHATBOT_URL).origin;

  protected onMessage(event: MessageEvent): void {
    if (event.origin !== this.chatbotOrigin) return;
    if (event.data === 'chat-open') this.isOpen.set(true);
    if (event.data === 'chat-closed') this.isOpen.set(false);
  }
}
