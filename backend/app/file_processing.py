import csv
import io
import json
from pathlib import Path

from pypdf import PdfReader


TEXT_EXTENSIONS = {
    ".txt",
    ".md",
    ".py",
    ".js",
    ".ts",
    ".tsx",
    ".jsx",
    ".html",
    ".css",
    ".scss",
    ".json",
    ".csv",
    ".xml",
    ".yaml",
    ".yml",
}


def extract_text(file_path: Path) -> str:
    suffix = file_path.suffix.lower()

    if suffix == ".pdf":
        return _extract_pdf_text(file_path)
    if suffix == ".csv":
        return _extract_csv_text(file_path)
    if suffix == ".json":
        return _extract_json_text(file_path)
    if suffix in TEXT_EXTENSIONS:
        return file_path.read_text(encoding="utf-8", errors="ignore")

    raw_bytes = file_path.read_bytes()
    try:
        return raw_bytes.decode("utf-8", errors="ignore")
    except UnicodeDecodeError:
        return ""


def summarize_text(text: str, filename: str) -> str:
    normalized = " ".join(text.split())
    if not normalized:
        return f"{filename} was uploaded successfully, but text extraction was limited for this file type."

    preview = normalized[:260]
    return f"{filename} contains {len(normalized.split())} words. Preview: {preview}"


def build_preview(text: str, max_length: int = 1200) -> str:
    normalized = " ".join(text.split())
    return normalized[:max_length] if normalized else "No text preview available."


def _extract_pdf_text(file_path: Path) -> str:
    reader = PdfReader(str(file_path))
    chunks: list[str] = []
    for page in reader.pages:
        chunks.append(page.extract_text() or "")
    return "\n".join(chunks)


def _extract_csv_text(file_path: Path) -> str:
    rows: list[str] = []
    with file_path.open("r", encoding="utf-8", errors="ignore", newline="") as handle:
        reader = csv.reader(handle)
        for index, row in enumerate(reader):
            rows.append(", ".join(row))
            if index >= 49:
                break
    return "\n".join(rows)


def _extract_json_text(file_path: Path) -> str:
    with file_path.open("r", encoding="utf-8", errors="ignore") as handle:
        data = json.load(handle)
    return json.dumps(data, indent=2)[:25000]
