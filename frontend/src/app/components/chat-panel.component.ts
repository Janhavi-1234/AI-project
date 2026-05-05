import { Component, EventEmitter, Input, Output } from '@angular/core';

import { ChatMessage, DocumentDetail } from '../models';


@Component({
  selector: 'app-chat-panel',
  template: `
    <section class="panel chat-panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Ask Anything</p>
          <h3>{{ document ? document.original_name : 'Select a document' }}</h3>
        </div>
        <span class="count-chip" *ngIf="messages.length">{{ messages[messages.length - 1].provider || 'chat' }}</span>
      </div>

      <div class="conversation" *ngIf="document; else emptyState">
        <div class="bubble assistant welcome" *ngIf="!messages.length">
          <p>I’m ready. Ask for summaries, dates, action items, risks, names, numbers, or anything else from this file.</p>
        </div>

        <div
          *ngFor="let message of messages"
          class="bubble"
          [class.user]="message.role === 'user'"
          [class.assistant]="message.role === 'assistant'"
        >
          <div class="bubble-head">
            <strong>{{ message.role === 'user' ? 'You' : 'Doc AII' }}</strong>
            <span>{{ message.createdAt | date: 'shortTime' }}</span>
          </div>
          <p>{{ message.content }}</p>

          <div class="citations" *ngIf="message.citations?.length">
            <blockquote *ngFor="let citation of message.citations">{{ citation }}</blockquote>
          </div>
        </div>

        <div class="bubble assistant loading" *ngIf="loading">
          <p>Scanning the selected document and composing a response...</p>
        </div>
      </div>

      <div class="composer">
        <textarea
          [(ngModel)]="question"
          rows="3"
          [disabled]="!document || loading"
          placeholder="Ask a focused question about the selected document."
        ></textarea>

        <button type="button" class="accent-button" [disabled]="!document || !question.trim() || loading" (click)="submit()">
          {{ loading ? 'Thinking...' : 'Send Message' }}
        </button>
      </div>

      <ng-template #emptyState>
        <p class="preview">Choose a file from the document rail to start chatting with it.</p>
      </ng-template>
    </section>
  `,
  styles: [
    `
      .chat-panel {
        display: grid;
        gap: 1.1rem;
        min-height: 720px;
      }

      .section-heading {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
      }

      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 0.72rem;
        color: var(--accent-dark);
        margin: 0 0 0.4rem;
      }

      h3 {
        margin: 0;
        font-family: 'Space Grotesk', sans-serif;
      }

      .count-chip {
        border-radius: 999px;
        padding: 0.45rem 0.85rem;
        background: rgba(49, 126, 92, 0.14);
        color: #1d6548;
        text-transform: capitalize;
        height: fit-content;
      }

      .preview {
        color: var(--muted);
        line-height: 1.6;
      }

      .conversation {
        display: grid;
        gap: 0.9rem;
        align-content: start;
        min-height: 420px;
        max-height: 460px;
        overflow: auto;
        padding-right: 0.35rem;
      }

      .bubble {
        max-width: 85%;
        display: grid;
        gap: 0.55rem;
        padding: 1rem;
        border-radius: 24px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.9);
      }

      .bubble.user {
        justify-self: end;
        background: linear-gradient(135deg, #ef6c2f, #ff9554);
        color: white;
        border-color: transparent;
      }

      .bubble.assistant {
        justify-self: start;
        background: rgba(255, 255, 255, 0.82);
      }

      .bubble.welcome,
      .bubble.loading {
        max-width: 100%;
      }

      .bubble-head {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        font-size: 0.85rem;
      }

      .bubble p {
        margin: 0;
        line-height: 1.6;
        white-space: pre-wrap;
      }

      .composer {
        display: grid;
        gap: 0.85rem;
      }

      textarea {
        width: 100%;
        border: 1px solid var(--line);
        border-radius: 22px;
        padding: 1rem 1.1rem;
        resize: vertical;
        background: rgba(255, 255, 255, 0.88);
      }

      blockquote {
        margin: 0.45rem 0 0;
        padding-left: 1rem;
        border-left: 3px solid var(--accent);
        color: var(--muted);
        font-size: 0.92rem;
      }
    `,
  ],
})
export class ChatPanelComponent {
  @Input() document: DocumentDetail | null = null;
  @Input() messages: ChatMessage[] = [];
  @Input() loading = false;
  @Output() ask = new EventEmitter<string>();

  question = '';

  submit(): void {
    const trimmed = this.question.trim();
    if (trimmed) {
      this.ask.emit(trimmed);
      this.question = '';
    }
  }
}
