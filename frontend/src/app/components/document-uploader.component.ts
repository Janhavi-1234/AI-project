import { Component, EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-document-uploader',
  template: `
    <section class="panel upload-panel">
      <div class="intro-row">
        <div>
          <p class="eyebrow">Upload + Index</p>
          <h2>Bring a file in. Turn it into a conversation.</h2>
          <p class="muted">
            Upload reports, PDFs, notes, CSVs, JSON, and code files. Doc AII stores them, extracts
            text, and keeps them ready for later questions.
          </p>
        </div>

        <div class="upload-hint">
          <strong>Fast lane</strong>
          <span>Pick a file, preview it here, upload, then chat with it instantly.</span>
        </div>
      </div>

      <label class="drop-zone" [class.has-file]="selectedFile">
        <input type="file" (change)="onFileSelected($event)">
        <span class="drop-title">{{ selectedFile ? selectedFile.name : 'Choose a file to upload' }}</span>
        <small>{{ selectedFile ? selectedFile.type || 'Unknown type' : 'PDF, TXT, CSV, JSON, code, and more' }}</small>
      </label>

      <div class="file-preview" *ngIf="selectedFile">
        <div>
          <p class="meta-label">File ready</p>
          <strong>{{ selectedFile.name }}</strong>
        </div>
        <div>
          <p class="meta-label">Size</p>
          <strong>{{ formatBytes(selectedFile.size) }}</strong>
        </div>
        <div>
          <p class="meta-label">Type</p>
          <strong>{{ selectedFile.type || 'Unknown' }}</strong>
        </div>
      </div>

      <button type="button" class="accent-button" [disabled]="!selectedFile" (click)="upload()">
        Upload Document
      </button>
    </section>
  `,
  styles: [
    `
      .upload-panel {
        display: grid;
        gap: 1.2rem;
      }

      .intro-row {
        display: grid;
        grid-template-columns: 1.4fr 0.8fr;
        gap: 1rem;
        align-items: start;
      }

      .drop-zone {
        display: grid;
        place-items: center;
        min-height: 170px;
        border: 2px dashed var(--line);
        border-radius: 26px;
        background: linear-gradient(135deg, rgba(255,255,255,0.8), rgba(239,108,47,0.08));
        text-align: center;
        padding: 1.5rem;
        cursor: pointer;
        gap: 0.35rem;
      }

      .drop-zone.has-file {
        border-color: var(--accent);
        background: linear-gradient(135deg, rgba(239,108,47,0.14), rgba(255,255,255,0.9));
      }

      .drop-zone input {
        display: none;
      }

      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 0.72rem;
        color: var(--accent-dark);
        margin: 0 0 0.5rem;
      }

      h2 {
        margin: 0;
        font-size: clamp(1.8rem, 3vw, 3rem);
        font-family: 'Space Grotesk', sans-serif;
      }

      .muted {
        margin: 0;
        color: var(--muted);
        max-width: 56ch;
      }

      .drop-title {
        font-size: 1.05rem;
        font-weight: 600;
      }

      .upload-hint,
      .file-preview {
        border-radius: 24px;
        background: rgba(255, 255, 255, 0.65);
        border: 1px solid var(--line);
        padding: 1rem;
      }

      .upload-hint {
        display: grid;
        gap: 0.35rem;
        color: var(--muted);
      }

      .upload-hint strong,
      .file-preview strong {
        color: var(--ink);
      }

      .file-preview {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
      }

      .meta-label {
        margin: 0 0 0.3rem;
        color: var(--muted);
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0.14em;
      }

      .accent-button {
        justify-self: start;
      }

      @media (max-width: 900px) {
        .intro-row,
        .file-preview {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DocumentUploaderComponent {
  @Output() fileChosen = new EventEmitter<File>();

  selectedFile: File | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  upload(): void {
    if (this.selectedFile) {
      this.fileChosen.emit(this.selectedFile);
      this.selectedFile = null;
    }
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
}
