from __future__ import annotations

import math
import re
import subprocess

import httpx

from .config import get_settings


def answer_question(document_text: str, question: str) -> tuple[str, list[str], str]:
    citations = _select_relevant_passages(document_text, question)
    ollama_answer = _ask_ollama(question, citations)

    if ollama_answer:
        return ollama_answer, citations, "ollama"

    fallback = _fallback_answer(citations)
    return fallback, citations, "local-retrieval"


def _ask_ollama(question: str, citations: list[str]) -> str | None:
    settings = get_settings()
    context = "\n\n".join(citations) if citations else "No extractable text was available."
    prompt = (
        "You answer questions about uploaded documents.\n"
        "Use only the context provided below.\n"
        "If the context is incomplete, say so clearly.\n"
        "Respond in a helpful, conversational tone.\n\n"
        f"Question: {question}\n\n"
        f"Context:\n{context}"
    )

    return _ask_ollama_http(settings.ollama_base_url, settings.ollama_model, prompt) or _ask_ollama_cli(
        settings.ollama_model, prompt
    )


def _ask_ollama_http(base_url: str, model: str, prompt: str) -> str | None:
    try:
        response = httpx.post(
            f"{base_url}/api/generate",
            json={"model": model, "prompt": prompt, "stream": False},
            timeout=90.0,
        )
        response.raise_for_status()
        payload = response.json()
        answer = payload.get("response", "").strip()
        return answer or None
    except Exception:
        return None


def _ask_ollama_cli(model: str, prompt: str) -> str | None:
    try:
        result = subprocess.run(
            ["ollama", "run", model, prompt],
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )
        if result.returncode != 0:
            return None

        answer = result.stdout.strip()
        return answer or None
    except Exception:
        return None


def _select_relevant_passages(document_text: str, question: str, limit: int = 3) -> list[str]:
    chunks = _chunk_text(document_text)
    if not chunks:
        return []

    keywords = re.findall(r"\w+", question.lower())
    scored = []
    for chunk in chunks:
        lower_chunk = chunk.lower()
        overlap = sum(lower_chunk.count(keyword) for keyword in keywords if len(keyword) > 2)
        density = overlap / math.sqrt(max(len(chunk.split()), 1))
        if density > 0:
            scored.append((density, chunk))

    scored.sort(key=lambda item: item[0], reverse=True)
    top_chunks = [chunk for _, chunk in scored[:limit]]
    return top_chunks or chunks[:1]


def _chunk_text(text: str, chunk_size: int = 800) -> list[str]:
    normalized = " ".join(text.split())
    if not normalized:
        return []

    words = normalized.split()
    chunks: list[str] = []
    for start in range(0, len(words), chunk_size):
        chunks.append(" ".join(words[start : start + chunk_size]))
    return chunks[:8]


def _fallback_answer(citations: list[str]) -> str:
    if not citations:
        return (
            "I could not extract enough readable text to answer this question. "
            "Try uploading a text-based file such as PDF, TXT, CSV, JSON, or code files."
        )

    return (
        "I could not reach the local Ollama model, so here are the most relevant document excerpts I found:\n\n"
        + "\n\n".join(citations)
    )
