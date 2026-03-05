# Offline Multi-AI Assistant (Jarvis-style)

This project is a fully offline multi-AI assistant platform that runs locally using Ollama and multiple LLM models. It features a modern chat interface, multi-model comparison, fusion engine, voice interaction, and a professional dashboard UI built with TailwindCSS.

## Features

- Chat interface with multiple local AI models (llama3, mistral, phi3)
- Fusion engine merges outputs, de‑duplicates, and assigns a confidence score
- Smart model router selects phi3 for coding, llama3 for reasoning, mistral for fast replies (auto or manual selection)
- Offline voice commands: Vosk for speech‑to‑text and pyttsx3 for text‑to‑speech
- In‑memory conversation history with simple memory manager
- Asynchronous, parallel model requests with logging and error handling
- Comprehensive backend logging (prompt, routing, raw Ollama responses)
- Loading/typing indicators, automatic scrolling and animated bubbles in UI
- Modern dashboard with glassmorphism cards, gradient background, dark/light toggle, responsive layout, and smooth transitions

## Tech Stack

**Backend:** Python, Flask, GRPC (optional), Async tasks, REST API

**Frontend:** HTML5, TailwindCSS, JavaScript

**AI Runtime:** Ollama local runtime

## Installation

1. **Clone the repository**

   ```bash
   git clone <repo-url> jarvis3
   cd jarvis3
   ```

2. **Create a virtual environment** (optional but recommended)

   ```bash
   python -m venv venv
   source venv/Scripts/activate  # Windows
   ```

3. **Install Python dependencies**

   ```bash
   pip install -r requirements.txt
   ```

4. **Install Ollama**

   Download and install from [https://ollama.com](https://ollama.com).

5. **Download models**

   ```bash
   ollama pull llama3
   ollama pull mistral
   ollama pull phi3
   ```

6. **(Optional) Download voice models**

   For offline speech-to-text with Vosk, download a model and place it under `models/vosk`. Example:

   ```bash
   mkdir -p models/vosk
   # follow instructions on https://alphacephei.com/vosk/models
   ```

   The backend endpoint will use this model to transcribe audio sent by the frontend. The front end records using the WebM format; in production you may need to convert to WAV (e.g. via ffmpeg) before feeding into Vosk.

6. **Run the server**

   ```bash
   python app.py
   ```

7. **Open your browser**

   Visit `http://127.0.0.1:5000` to access the dashboard.

## Usage

- Start a new chat, select or auto-route models, and interact via text or voice.
- Responses from each model appear side-by-side, along with a fused summary.
- Use settings to toggle dark/light mode, manage memory, and more.

## Notes

- All functionality is offline after models are downloaded.
- Customize routing, fusion logic, and UI as needed.

---

This repository is intended as a starting point for building a Jarvis-style assistant. Contributions and enhancements are welcome.