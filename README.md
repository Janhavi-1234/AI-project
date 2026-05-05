# Doc AII

Doc AII is a full-stack starter for uploading documents, storing them, extracting readable content, and asking AI-assisted questions about each file later.

## Stack

- Backend: FastAPI + SQLite
- Frontend: Angular
- AI layer: local Ollama model when available, otherwise local retrieval fallback

## What works now

- Upload files from the frontend
- Store original files on disk
- Save document metadata in SQLite
- Extract text from PDF, TXT, CSV, JSON, and common code/text files
- Re-open saved documents later
- Ask questions against one selected document
- Use a free local Ollama model for document answers

## Project structure

- `backend/` FastAPI app
- `frontend/` Angular app
- `backend/storage/uploads/` uploaded files
- `backend/storage/doc_aii.db` SQLite database generated at runtime

## Run backend

```bash
cd /home/spxlpt042/ai-project/backend
../venv/bin/pip install -r requirements.txt
../venv/bin/uvicorn app.main:app --reload
```

Backend runs on `http://localhost:8000`.

## Run frontend

```bash
cd /home/spxlpt042/ai-project/frontend
npm install
npm start
```

Frontend runs on `http://localhost:4200`.

## Local AI setup with Ollama

Copy `backend/.env.example` to `backend/.env` and set:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
```

Then install Ollama on your machine and pull a model such as:

```bash
ollama pull qwen2.5:3b
ollama serve
```

Without Ollama running, Doc AII still works using a local retrieval-style fallback mode.

## Suggested next features

- Multi-document chat
- User login and per-user libraries
- OCR for images and scanned PDFs
- Vector search for better answers
- Background processing for large files
