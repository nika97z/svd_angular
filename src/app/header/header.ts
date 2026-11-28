import { Component, ElementRef, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../shared/logo';
import { MenuState } from '../shared/menu-state';
import { CONTACT_EMAIL, NAV_LINKS } from '../site.config';

/** Home page header: a horizontal menu on desktop, a burger menu on phones and tablets. */
@Component({
  selector: 'app-header',
  imports: [RouterLink, Logo],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class Header {
  protected readonly menu = new MenuState();
  /** "Home" is left out because this header is only used on the home page. */
  protected readonly links = NAV_LINKS.filter((link) => link.path !== '/');
  protected readonly email = CONTACT_EMAIL;
  private readonly burger = viewChild.required<ElementRef<HTMLButtonElement>>('burger');

  protected onEscape(): void {
    if (!this.menu.isOpen()) return;
    this.menu.close();
    this.burger().nativeElement.focus();
  }
}
