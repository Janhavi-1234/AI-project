import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ChatResponse, DocumentDetail, DocumentItem } from '../models';


@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:8000/api';

  constructor(private readonly http: HttpClient) {}

  listDocuments(): Observable<DocumentItem[]> {
    return this.http.get<DocumentItem[]>(`${this.baseUrl}/documents`);
  }

  getDocument(documentId: number): Observable<DocumentDetail> {
    return this.http.get<DocumentDetail>(`${this.baseUrl}/documents/${documentId}`);
  }

  uploadDocument(file: File): Observable<DocumentDetail> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<DocumentDetail>(`${this.baseUrl}/documents/upload`, formData);
  }

  askDocument(documentId: number, question: string): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.baseUrl}/chat`, {
      document_id: documentId,
      question,
    });
  }

  getPreviewUrl(documentId: number): string {
    return `${this.baseUrl}/documents/${documentId}/preview`;
  }
}
