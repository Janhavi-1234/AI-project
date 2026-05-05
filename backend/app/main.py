from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .ai_service import answer_question
from .config import UPLOADS_DIR, get_settings
from .db import get_connection, init_db
from .file_processing import build_preview, extract_text, summarize_text
from .schemas import ChatRequest, ChatResponse, DocumentDetailResponse, DocumentResponse


settings = get_settings()
app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:4200", "http://127.0.0.1:4200"],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    init_db()


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/documents/upload", response_model=DocumentDetailResponse)
async def upload_document(file: UploadFile = File(...)) -> DocumentDetailResponse:
    suffix = Path(file.filename or "").suffix
    stored_name = f"{uuid4().hex}{suffix}"
    destination = UPLOADS_DIR / stored_name
    content = await file.read()
    destination.write_bytes(content)

    extracted_text = extract_text(destination)[:40000]
    summary = summarize_text(extracted_text, file.filename or stored_name)
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO documents (
                original_name, stored_name, content_type, size_bytes, summary, extracted_text, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                file.filename or stored_name,
                stored_name,
                file.content_type,
                len(content),
                summary,
                extracted_text,
                created_at,
            ),
        )
        document_id = cursor.lastrowid

    return DocumentDetailResponse(
        id=document_id,
        original_name=file.filename or stored_name,
        content_type=file.content_type,
        size_bytes=len(content),
        summary=summary,
        created_at=datetime.fromisoformat(created_at),
        extracted_text_preview=build_preview(extracted_text),
    )


@app.get("/api/documents", response_model=list[DocumentResponse])
def list_documents() -> list[DocumentResponse]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, original_name, content_type, size_bytes, summary, created_at
            FROM documents
            ORDER BY datetime(created_at) DESC
            """
        ).fetchall()

    return [DocumentResponse(**dict(row)) for row in rows]


@app.get("/api/documents/{document_id}", response_model=DocumentDetailResponse)
def get_document(document_id: int) -> DocumentDetailResponse:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT id, original_name, content_type, size_bytes, summary, created_at, extracted_text
            FROM documents
            WHERE id = ?
            """,
            (document_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    payload = dict(row)
    payload["extracted_text_preview"] = build_preview(payload.pop("extracted_text"))
    return DocumentDetailResponse(**payload)


@app.get("/api/documents/{document_id}/download")
def download_document(document_id: int) -> FileResponse:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT original_name, stored_name, content_type FROM documents WHERE id = ?",
            (document_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = UPLOADS_DIR / row["stored_name"]
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Stored file missing")

    return FileResponse(path=file_path, filename=row["original_name"])


@app.get("/api/documents/{document_id}/preview")
def preview_document(document_id: int) -> FileResponse:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT original_name, stored_name, content_type FROM documents WHERE id = ?",
            (document_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = UPLOADS_DIR / row["stored_name"]
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Stored file missing")

    headers = {"Content-Disposition": f'inline; filename="{row["original_name"]}"'}
    return FileResponse(path=file_path, media_type=row["content_type"], headers=headers)


@app.post("/api/chat", response_model=ChatResponse)
def chat_with_document(request: ChatRequest) -> ChatResponse:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT extracted_text FROM documents WHERE id = ?",
            (request.document_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    answer, citations, provider = answer_question(row["extracted_text"], request.question)
    return ChatResponse(answer=answer, citations=citations, provider=provider)
