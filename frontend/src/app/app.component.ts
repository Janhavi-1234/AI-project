import { Component, OnInit } from '@angular/core';

import { ChatMessage, DocumentDetail, DocumentItem } from './models';
import { ApiService } from './services/api.service';


@Component({
  selector: 'app-root',
  template: `
    <main class="shell">
      <section class="hero panel">
        <div class="hero-copy-block">
          <p class="eyebrow">Doc AII Workspace</p>
          <h1>Upload, preview, store, and chat with your documents.</h1>
          <p class="hero-copy">
            Keep your files in one place, browse them from a fast sidebar rail, inspect previews,
            and ask questions in a natural conversation view.
          </p>
        </div>

        <div class="hero-metrics">
          <div>
            <strong>{{ documents.length }}</strong>
            <span>Stored docs</span>
          </div>
          <div>
            <strong>{{ selectedDocument ? selectedDocument.original_name : 'No selection' }}</strong>
            <span>Open document</span>
          </div>
          <div>
            <strong>{{ chatMessages.length }}</strong>
            <span>Chat turns</span>
          </div>
        </div>
      </section>

      <section class="workspace-grid">
        <app-document-list
          class="sidebar"
          [documents]="documents"
          [selectedId]="selectedDocument?.id ?? null"
          (select)="loadDocument($event)"
        ></app-document-list>

        <section class="main-column">
          <app-document-uploader (fileChosen)="upload($event)"></app-document-uploader>

          <section class="panel preview-panel">
            <div class="preview-header">
              <div>
                <p class="eyebrow">Preview</p>
                <h3>{{ selectedDocument ? selectedDocument.original_name : 'No document selected' }}</h3>
              </div>
              <span class="count-chip" *ngIf="selectedDocument">{{ selectedDocument.content_type || 'file' }}</span>
            </div>

            <div *ngIf="selectedDocument; else previewEmpty" class="preview-grid">
              <div class="preview-stats">
                <div>
                  <p>Size</p>
                  <strong>{{ formatBytes(selectedDocument.size_bytes) }}</strong>
                </div>
                <div>
                  <p>Created</p>
                  <strong>{{ selectedDocument.created_at | date: 'mediumDate' }}</strong>
                </div>
                <div>
                  <p>Status</p>
                  <strong>Ready to chat</strong>
                </div>
              </div>

              <div class="preview-body">
                <h4>Original file preview</h4>
                <p>{{ selectedDocument.summary }}</p>

                <ng-container [ngSwitch]="getPreviewMode(selectedDocument)">
                  <object
                    *ngSwitchCase="'pdf'"
                    class="preview-frame"
                    [data]="previewUrl || ''"
                    type="application/pdf"
                  >
                  </object>

                  <iframe
                    *ngSwitchCase="'browser'"
                    class="preview-frame"
                    [src]="previewUrl || ''"
                    title="Document preview"
                  ></iframe>

                  <img
                    *ngSwitchCase="'image'"
                    class="preview-image"
                    [src]="previewUrl || ''"
                    [alt]="selectedDocument.original_name"
                  >

                  <div *ngSwitchDefault class="preview-fallback">
                    <p>This file type cannot be shown exactly inside the browser preview yet.</p>
                    <a *ngIf="previewUrl" class="preview-link" [href]="previewUrl" target="_blank" rel="noreferrer">
                      Open original file
                    </a>
                    <div class="preview-text">{{ selectedDocument.extracted_text_preview }}</div>
                  </div>
                </ng-container>
              </div>
            </div>

            <ng-template #previewEmpty>
              <p class="empty-copy">Upload a document or choose one from the rail to see its preview here.</p>
            </ng-template>
          </section>

          <app-chat-panel
            [document]="selectedDocument"
            [messages]="chatMessages"
            [loading]="chatLoading"
            (ask)="askQuestion($event)"
          ></app-chat-panel>
        </section>
      </section>

      <p class="status" *ngIf="statusMessage">{{ statusMessage }}</p>
    </main>
  `,
  styles: [
    `
      .shell {
        width: min(1380px, calc(100vw - 2rem));
        margin: 0 auto;
        padding: 1.5rem 0 3rem;
      }

      .panel {
        backdrop-filter: blur(14px);
        background: var(--panel);
        border: 1px solid rgba(255, 255, 255, 0.45);
        border-radius: 30px;
        box-shadow: var(--shadow);
        padding: 1.4rem;
      }

      .hero {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1.5rem;
        margin-bottom: 1.2rem;
      }

      .hero-copy-block {
        display: grid;
        gap: 0.8rem;
      }

      .hero h1 {
        margin: 0;
        font-size: clamp(2.2rem, 5vw, 4.8rem);
        line-height: 0.96;
        font-family: 'Space Grotesk', sans-serif;
        max-width: 12ch;
      }

      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 0.72rem;
        color: var(--accent-dark);
        margin: 0 0 0.5rem;
      }

      .hero-copy,
      .status {
        color: var(--muted);
      }

      .hero-metrics {
        display: grid;
        gap: 1rem;
        align-content: end;
      }

      .hero-metrics div {
        border-radius: 24px;
        padding: 1rem;
        background: linear-gradient(135deg, rgba(255,255,255,0.86), rgba(239,108,47,0.08));
      }

      .hero-metrics strong {
        display: block;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.4rem;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .workspace-grid {
        display: grid;
        grid-template-columns: 320px minmax(0, 1fr);
        gap: 1.2rem;
        align-items: start;
      }

      .sidebar {
        position: sticky;
        top: 1rem;
      }

      .main-column {
        display: grid;
        gap: 1.2rem;
      }

      .preview-panel {
        display: grid;
        gap: 1rem;
      }

      .preview-header,
      .preview-stats {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
      }

      .preview-header h3,
      .preview-body h4 {
        margin: 0;
        font-family: 'Space Grotesk', sans-serif;
      }

      .preview-grid {
        display: grid;
        gap: 1rem;
      }

      .preview-stats {
        flex-wrap: wrap;
      }

      .preview-stats div {
        min-width: 160px;
        padding: 1rem;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.68);
        border: 1px solid var(--line);
      }

      .preview-stats p {
        margin: 0 0 0.35rem;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.14em;
        font-size: 0.76rem;
      }

      .preview-body {
        display: grid;
        gap: 0.85rem;
      }

      .preview-body p,
      .preview-text,
      .empty-copy,
      .preview-fallback p {
        color: var(--muted);
      }

      .preview-frame,
      .preview-image {
        width: 100%;
        min-height: 560px;
        border: 1px solid var(--line);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.78);
      }

      .preview-frame {
        display: block;
      }

      .preview-image {
        object-fit: contain;
        padding: 0.75rem;
      }

      .preview-fallback {
        display: grid;
        gap: 0.85rem;
      }

      .preview-link {
        width: fit-content;
        border-radius: 999px;
        padding: 0.7rem 1rem;
        color: white;
        text-decoration: none;
        background: linear-gradient(135deg, var(--accent), #ff8e45);
      }

      .preview-text {
        padding: 1rem;
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid var(--line);
        line-height: 1.7;
        max-height: 260px;
        overflow: auto;
        white-space: pre-wrap;
      }

      .count-chip {
        border-radius: 999px;
        padding: 0.45rem 0.85rem;
        background: var(--accent-soft);
        font-size: 0.9rem;
        height: fit-content;
      }

      .status {
        margin: 1rem 0 0;
        padding-left: 0.35rem;
      }

      @media (max-width: 900px) {
        .hero,
        .workspace-grid {
          grid-template-columns: 1fr;
        }

        .hero h1 {
          max-width: 100%;
        }

        .sidebar {
          position: static;
        }

        .preview-frame,
        .preview-image {
          min-height: 420px;
        }
      }
    `,
  ],
})
export class AppComponent implements OnInit {
  documents: DocumentItem[] = [];
  selectedDocument: DocumentDetail | null = null;
  chatMessages: ChatMessage[] = [];
  chatLoading = false;
  previewUrl: string | null = null;
  statusMessage = 'Loading your document room...';

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.refreshDocuments();
  }

  refreshDocuments(): void {
    this.api.listDocuments().subscribe({
      next: (documents) => {
        this.documents = documents;
        this.statusMessage = documents.length
          ? 'Your library is ready. Pick a document or upload a new one.'
          : 'No documents yet. Upload one to get started.';

        if (documents.length && !this.selectedDocument) {
          this.loadDocument(documents[0].id);
        }
      },
      error: () => {
        this.statusMessage = 'Backend is not reachable yet. Start the FastAPI server to connect the UI.';
      },
    });
  }

  upload(file: File): void {
    this.statusMessage = `Uploading ${file.name}...`;
    this.api.uploadDocument(file).subscribe({
      next: (document) => {
        this.selectedDocument = document;
        this.chatMessages = [];
        this.previewUrl = this.api.getPreviewUrl(document.id);
        this.statusMessage = `${document.original_name} is stored and ready for questions.`;
        this.refreshDocuments();
      },
      error: () => {
        this.statusMessage = 'Upload failed. Check that the backend is running and the file is supported.';
      },
    });
  }

  loadDocument(documentId: number): void {
    this.api.getDocument(documentId).subscribe({
      next: (document) => {
        this.selectedDocument = document;
        this.chatMessages = [];
        this.previewUrl = this.api.getPreviewUrl(document.id);
        this.statusMessage = `${document.original_name} is open and ready.`;
      },
      error: () => {
        this.statusMessage = 'Could not load that document.';
      },
    });
  }

  askQuestion(question: string): void {
    if (!this.selectedDocument) {
      return;
    }

    this.chatMessages = [
      ...this.chatMessages,
      {
        role: 'user',
        content: question,
        createdAt: new Date().toISOString(),
      },
    ];
    this.chatLoading = true;
    this.statusMessage = 'Analyzing the selected document...';

    this.api.askDocument(this.selectedDocument.id, question).subscribe({
      next: (response) => {
        this.chatMessages = [
          ...this.chatMessages,
          {
            role: 'assistant',
            content: response.answer,
            citations: response.citations,
            provider: response.provider,
            createdAt: new Date().toISOString(),
          },
        ];
        this.chatLoading = false;
        this.statusMessage = 'Answer ready.';
      },
      error: () => {
        this.chatLoading = false;
        this.statusMessage = 'Question failed. Try again after the backend finishes indexing the document.';
      },
    });
  }

  formatBytes(size: number): string {
    if (size < 1024) {
      return `${size} B`;
    }
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  getPreviewMode(document: DocumentDetail): 'pdf' | 'browser' | 'image' | 'fallback' {
    const contentType = (document.content_type || '').toLowerCase();
    const filename = document.original_name.toLowerCase();

    if (contentType.startsWith('image/')) {
      return 'image';
    }

    if (contentType.includes('pdf') || filename.endsWith('.pdf')) {
      return 'pdf';
    }

    if (
      contentType.startsWith('text/') ||
      contentType.includes('json') ||
      contentType.includes('xml') ||
      filename.endsWith('.md') ||
      filename.endsWith('.csv') ||
      filename.endsWith('.py') ||
      filename.endsWith('.ts') ||
      filename.endsWith('.js') ||
      filename.endsWith('.html') ||
      filename.endsWith('.css')
    ) {
      return 'browser';
    }

    return 'fallback';
  }
}
