import { Component, DOCUMENT, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatWidget } from './chat-widget/chat-widget';
import { CHATBOT_URL } from './site.config';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ChatWidget],
  templateUrl: './app.html',
  // Turns on --chat-widget-clearance (styles.scss), the room pages leave for the chat widget.
  host: { '[class.has-chat-widget]': 'chatbotEnabled' },
})
export class App {
  private readonly document = inject(DOCUMENT);
  protected readonly chatbotEnabled = CHATBOT_URL !== '';

  /** A plain href="#main-content" would navigate to the home page because of <base href="/">. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    const main = this.document.getElementById('main-content');
    main?.focus();
    main?.scrollIntoView();
  }
}
