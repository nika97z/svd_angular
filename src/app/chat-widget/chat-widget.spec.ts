import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CHATBOT_URL } from '../site.config';
import { ChatWidget } from './chat-widget';

describe.skipIf(!CHATBOT_URL)('ChatWidget', () => {
  let fixture: ComponentFixture<ChatWidget>;
  let frame: HTMLIFrameElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChatWidget] }).compileComponents();
    fixture = TestBed.createComponent(ChatWidget);
    await fixture.whenStable();
    frame = (fixture.nativeElement as HTMLElement).querySelector('iframe')!;
  });

  async function post(data: string, origin: string): Promise<void> {
    window.dispatchEvent(new MessageEvent('message', { data, origin }));
    await fixture.whenStable();
  }

  it('ignores resize requests from other websites', async () => {
    await post('chat-open', 'https://evil.example');
    expect(frame.classList.contains('chatbot-frame--open')).toBe(false);
  });

  it('opens and closes when the chatbot asks', async () => {
    const origin = new URL(CHATBOT_URL).origin;
    await post('chat-open', origin);
    expect(frame.classList.contains('chatbot-frame--open')).toBe(true);
    await post('chat-closed', origin);
    expect(frame.classList.contains('chatbot-frame--open')).toBe(false);
  });
});
