import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Footer } from '../footer/footer';
import { Logo } from '../shared/logo';
import { CHATBOT_URL, CONTACT_EMAIL } from '../site.config';

@Component({
  selector: 'app-privacy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, Footer],
  templateUrl: './privacy.html',
  styleUrl: './privacy.scss',
})
export class Privacy {
  protected readonly email = CONTACT_EMAIL;
  protected readonly chatbotHost = CHATBOT_URL ? new URL(CHATBOT_URL).host : '';
}
