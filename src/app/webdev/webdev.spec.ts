import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Webdev } from './webdev';

describe('Webdev', () => {
  let fixture: ComponentFixture<Webdev>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Webdev],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Webdev);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('sends the CONTACT US button to the contact page', () => {
    expect(element.querySelector('.overlay-link')?.getAttribute('href')).toBe('/contact');
  });

  it('includes Contact in the menu', () => {
    const links = [...element.querySelectorAll('.nav-links a')].map((a) => a.getAttribute('href'));
    expect(links).toContain('/contact');
  });

  it('has a single h1 with the page headline', () => {
    const headings = element.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0].textContent).toContain('WEBSITE DESIGN');
  });

  it('opens one service description at a time', async () => {
    const toggles = element.querySelectorAll<HTMLButtonElement>('.service-toggle');
    expect(toggles.length).toBe(5);

    toggles[1].click();
    await fixture.whenStable();
    expect(toggles[1].getAttribute('aria-expanded')).toBe('true');

    toggles[2].click();
    await fixture.whenStable();
    expect(toggles[1].getAttribute('aria-expanded')).toBe('false');
    expect(toggles[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('does not load the 3D atom on small screens', () => {
    expect(element.querySelector('app-atom')).toBeNull();
  });
});
