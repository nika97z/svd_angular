import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CHATBOT_URL } from '../site.config';

/** The scrolling "... is here to help you." strip below the hero (pure CSS animation). */
@Component({
  selector: 'app-runnertext',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './runnertext.html',
  styleUrl: './runnertext.scss',
})
export class Runnertext {
  // Only point visitors at the chatbot while the chat widget is switched on.
  protected readonly text = CHATBOT_URL
    ? 'Our chatbot is here to help you.'
    : 'Our team is here to help you.';
  /** Four identical copies; the animation moves the strip by exactly one copy and repeats. */
  protected readonly copies = [0, 1, 2, 3];
}
