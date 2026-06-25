# 🤖 Doc AII: Intelligent Document Assistant

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular)](https://angular.io/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Ollama](https://img.shields.io/badge/Ollama-black?style=for-the-badge)](https://ollama.com/)

**Doc AII** is a sophisticated full-stack application designed to transform how you interact with your documents. By leveraging local AI models, it allows users to upload, process, and query their documents in a secure, private environment.

---

## ✨ Key Features

- 📂 **Multi-Format Support**: Seamlessly extract text from PDF, TXT, CSV, JSON, and various code files.
- 🧠 **Local AI Integration**: Powered by **Ollama** (Qwen2.5:3b) for intelligent, private document querying.
- 🔍 **Hybrid Retrieval**: Features a robust fallback mechanism using local retrieval when AI models are offline.
- ⚡ **Real-time Interaction**: Built with a high-performance **FastAPI** backend and a responsive **Angular** frontend.
- 💾 **Persistent Storage**: Integrated SQLite database for reliable document metadata management.

---

## 🏗️ Project Architecture

The project is structured into two main components:

- **`backend/`**: A FastAPI-based REST API handling file processing, database operations, and AI orchestration.
- **`frontend/`**: A modern Angular application providing an intuitive user interface for document management.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js & npm
- [Ollama](https://ollama.com/) (for AI features)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Update OLLAMA_BASE_URL and OLLAMA_MODEL if necessary
   ```
4. Start the server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the application:
   ```bash
   npm start
   ```
   The app will be available at `http://localhost:4200`.

---

## 🗺️ Roadmap

- [ ] **Multi-document Chat**: Context-aware conversations across multiple files.
- [ ] **User Authentication**: Secure accounts and private document libraries.
- [ ] **OCR Integration**: Optical Character Recognition for scanned PDFs and images.
- [ ] **Vector Search**: Advanced semantic search using vector embeddings.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
