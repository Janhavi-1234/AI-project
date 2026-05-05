export interface DocumentItem {
  id: number;
  original_name: string;
  content_type?: string;
  size_bytes: number;
  summary: string;
  created_at: string;
}

export interface DocumentDetail extends DocumentItem {
  extracted_text_preview: string;
}

export interface ChatResponse {
  answer: string;
  citations: string[];
  provider: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: string[];
  provider?: string;
  createdAt: string;
}
