import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Contact } from './contact';

describe('Contact', () => {
  let fixture: ComponentFixture<Contact>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  function fillAndSubmit(): void {
    element.querySelector<HTMLInputElement>('#contact-name')!.value = 'Ann';
    element.querySelector<HTMLInputElement>('#contact-email')!.value = 'ann@example.com';
    element.querySelector<HTMLTextAreaElement>('#contact-message')!.value = 'Hello';
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('labels every field and marks it required', () => {
    for (const id of ['contact-name', 'contact-email', 'contact-message']) {
      expect(element.querySelector(`label[for="${id}"]`)).not.toBeNull();
      expect(element.querySelector(`#${id}`)?.hasAttribute('required')).toBe(true);
    }
  });

  it('still works without JavaScript (the form posts to the API)', () => {
    const form = element.querySelector('form')!;
    expect(form.getAttribute('method')).toBe('post');
    expect(form.getAttribute('action')).toBe('/api/contact');
  });

  it('sends the message and shows a confirmation', async () => {
    fillAndSubmit();
    const request = http.expectOne('/api/contact');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Ann',
      email: 'ann@example.com',
      message: 'Hello',
      company: '',
    });
    request.flush({ ok: true });
    await fixture.whenStable();
    expect(element.querySelector('.form-status.success')?.textContent).toContain('Message sent');
  });

  it("shows the server's error message", async () => {
    fillAndSubmit();
    http
      .expectOne('/api/contact')
      .flush(
        { error: 'Please enter a valid email address.' },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();
    expect(element.querySelector('.form-status.error')?.textContent).toContain(
      'Please enter a valid email address.',
    );
  });
});
