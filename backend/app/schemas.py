from datetime import datetime

from pydantic import BaseModel, Field


class DocumentResponse(BaseModel):
    id: int
    original_name: str
    content_type: str | None = None
    size_bytes: int
    summary: str
    created_at: datetime


class DocumentDetailResponse(DocumentResponse):
    extracted_text_preview: str = Field(..., description="A short preview of extracted content.")


class ChatRequest(BaseModel):
    document_id: int
    question: str = Field(min_length=3, max_length=2000)


class ChatResponse(BaseModel):
    answer: str
    citations: list[str]
    provider: str
