import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../shared/logo';
import { SocialIcon } from '../shared/social-icon';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../site.config';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, SocialIcon],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly email = CONTACT_EMAIL;
  protected readonly socials = SOCIAL_LINKS;
  protected readonly year = new Date().getFullYear();
}
