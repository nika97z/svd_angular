import { Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { Logo } from '../shared/logo';
import { MenuState } from '../shared/menu-state';
import { SocialIcon } from '../shared/social-icon';
import { CONTACT_EMAIL, NAV_LINKS, SOCIAL_LINKS } from '../site.config';

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

const GENERIC_ERROR = `Something went wrong. Please try again or email us at ${CONTACT_EMAIL}.`;

@Component({
  selector: 'app-contact',
  imports: [RouterLink, RouterLinkActive, Logo, SocialIcon],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class Contact {
  private readonly http = inject(HttpClient);

  protected readonly email = CONTACT_EMAIL;
  protected readonly socials = SOCIAL_LINKS;
  protected readonly links = NAV_LINKS;
  protected readonly menu = new MenuState();
  protected readonly status = signal<SubmitStatus>('idle');
  protected readonly errorMessage = signal(GENERIC_ERROR);

  private readonly burger = viewChild.required<ElementRef<HTMLButtonElement>>('burger');

  constructor() {
    const route = inject(ActivatedRoute);
    // Browsers without JavaScript post the form directly and are redirected back here
    // with ?status=sent or ?status=error. Read it after hydration so the HTML matches the server's.
    afterNextRender(() => {
      const result = route.snapshot.queryParamMap.get('status');
      if (result === 'sent') this.status.set('success');
      if (result === 'error') this.status.set('error');
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.status() === 'sending') return;

    const form = event.target as HTMLFormElement;
    const values = Object.fromEntries(new FormData(form).entries());

    this.status.set('sending');
    this.http.post('/api/contact', values).subscribe({
      next: () => {
        this.status.set('success');
        form.reset();
      },
      error: (response: HttpErrorResponse) => {
        const message = response.error?.error;
        this.errorMessage.set(typeof message === 'string' ? message : GENERIC_ERROR);
        this.status.set('error');
      },
    });
  }

  protected onEscape(): void {
    if (!this.menu.isOpen()) return;
    this.menu.close();
    this.burger().nativeElement.focus();
  }
}
