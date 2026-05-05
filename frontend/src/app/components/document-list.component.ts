import { Component, EventEmitter, Input, Output } from '@angular/core';

import { DocumentItem } from '../models';


@Component({
  selector: 'app-document-list',
  template: `
    <section class="panel nav-panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Library Nav</p>
          <h3>Document rail</h3>
        </div>
        <span class="count-chip">{{ documents.length }} stored</span>
      </div>

      <div class="nav-list" *ngIf="documents.length; else emptyState">
        <button
          type="button"
          class="doc-card"
          *ngFor="let document of documents"
          [class.active]="selectedId === document.id"
          (click)="select.emit(document.id)"
        >
          <h4>{{ document.original_name }}</h4>
        </button>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">Your library is empty. Upload your first document to begin.</div>
      </ng-template>
    </section>
  `,
  styles: [
    `
      .nav-panel {
        display: grid;
        gap: 1rem;
        height: 100%;
      }

      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }

      .section-heading h3,
      .doc-card h4 {
        margin: 0;
        font-family: 'Space Grotesk', sans-serif;
      }

      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 0.72rem;
        color: var(--accent-dark);
        margin: 0 0 0.4rem;
      }

      .count-chip {
        border-radius: 999px;
        padding: 0.45rem 0.85rem;
        background: var(--accent-soft);
        font-size: 0.9rem;
      }

      .nav-list {
        display: grid;
        gap: 0.85rem;
        align-content: start;
      }

      .doc-card {
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.78);
        border-radius: 18px;
        padding: 0.95rem 1rem;
        text-align: left;
        cursor: pointer;
        transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
      }

      .doc-card.active,
      .doc-card:hover {
        transform: translateX(4px);
        border-color: rgba(239, 108, 47, 0.45);
        box-shadow: 0 16px 30px rgba(193, 77, 22, 0.12);
        background: linear-gradient(135deg, rgba(239,108,47,0.12), rgba(255,255,255,0.92));
      }

      .doc-card h4 {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .empty-state {
        padding: 1.4rem;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.65);
        color: var(--muted);
      }
    `,
  ],
})
export class DocumentListComponent {
  @Input() documents: DocumentItem[] = [];
  @Input() selectedId: number | null = null;
  @Output() select = new EventEmitter<number>();
}
