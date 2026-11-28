import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Header } from './header';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('has a desktop menu that links to every page, including Contact', () => {
    const links = [...element.querySelectorAll('.desktop-nav a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(links).toContain('/contact');
    expect(links).toContain('/web-development');
  });

  it('opens with the burger button, keeps closed links out of the tab order, and closes on Escape', async () => {
    const burger = element.querySelector<HTMLButtonElement>('.burger')!;
    const menu = element.querySelector<HTMLElement>('#home-menu')!;
    expect(burger.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('inert')).toBe(true);

    burger.click();
    await fixture.whenStable();
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hasAttribute('inert')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(burger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(burger);
  });

  it('shows the email address as a mailto link', () => {
    expect(element.querySelector('.email')?.getAttribute('href')).toBe(
      'mailto:support@svdpixel.com',
    );
  });
});
