AI Empathy Simulator (Local – Windows)
======================================

This project is a **local-only AI Empathy Simulator** that runs entirely on your Windows machine.

- **Backend**: Python + FastAPI, ML emotion detection and empathy generation.
- **Frontend**: React + TypeScript (Vite), Tailwind CSS, Zustand, Framer Motion.
- **No EXE / installer** – you just run Python and Node dev servers.

---

Getting Started
---------------

### 1. Requirements

- **OS**: Windows 10 / 11 (64‑bit)
- **Python**: 3.10+
- **Node.js**: 18+
- **RAM**: 8 GB minimum (16 GB recommended for voice/vision)

Optional hardware:

- Microphone (for voice emotion)
- Webcam (for facial emotion)

---

```markdown
# AI Empathy Simulator

A local, privacy-focused empathy simulator that helps you practice putting emotions into words. It uses a small ML pipeline to detect emotional tone from user text (and in the future voice/face), fuses modality signals into a single emotional state, runs lightweight safety checks, and generates short empathetic replies.

This README documents how to run the project locally, the architecture, available APIs, developer notes, and troubleshooting tips.

---

## Table of contents

- [Key Features](#key-features)
- [Architecture Overview](#architecture-overview)
- [Requirements](#requirements)
- [Setup & Run (Quick Start)](#setup--run-quick-start)
   - [Backend (Python)](#backend-python)
   - [Frontend (React + Vite)](#frontend-react--vite)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Important Implementation Notes](#important-implementation-notes)
- [Safety & Privacy](#safety--privacy)
- [Troubleshooting](#troubleshooting)
- [Development Notes & Contributing](#development-notes--contributing)
- [Acknowledgements & Licenses](#acknowledgements--licenses)

---

## Key Features

- Text-based emotion detection and fusion pipeline (supports future voice/face modalities)
- Lightweight rule-based safety detector that flags crisis language
- Groq-based empathy response generation (requires API key)
- Responsive React frontend with animated message UI, theme switcher, and emotion visualization

## What this project does

The AI Empathy Simulator is a local conversational assistant focused on emotional understanding and supportive replies. It:

- Accepts free-form text from a user in a chat UI.
- Runs a text emotion model to detect emotional tone and per-emotion probabilities.
- Optionally (future) processes voice and face signals and fuses them together into a single emotional state.
- Runs a small rule-based safety detector to flag crisis language and surface a gentle, supportive safety message when needed.
- Uses the Groq API to generate short, human-like empathetic replies tailored to the detected emotional context.

All processing is done locally except for the optional Groq API call (only if you supply an API key).

## Benefits

This project aims to provide the following benefits:

- Privacy-first experimentation: runs on your machine with no external telemetry unless you configure an API key.
- Fast, focused interactions: short, friendly responses are generated to practice supportive conversational skills without long-form assistant verbosity.
- Extensible architecture: clear separation between modality detectors, fusion logic, safety checks, and response generation makes it straightforward to replace or extend components.
- Developer-friendly: uses FastAPI and Vite for a smooth developer experience with hot reload and simple scripts to run locally.
- Safety-aware: even in this demo form, the app includes a safety detector to avoid insensitive or harmful automated replies.


## Architecture Overview

High-level components:

- `backend/` (FastAPI)
   - `server.py` – HTTP endpoints for health, chat, and runtime flags
   - `emotion_text.py` – (text emotion model wrapper)
   - `fusion_engine.py` – fuses modality scores into a single `FusionResult`
   - `safety_detector.py` – checks for crisis language and returns `SafetySignal`
   - `empathy_generator.py` – calls Groq API to produce short empathetic replies
   - `schemas.py` – Pydantic models for request/response shapes

- `frontend/` (React + Vite)
   - `src/App.tsx` – main chat UI and message flow
   - `src/store/chatStore.ts` – Zustand store for chat state
   - `src/components/` – UI building blocks (emoji visualizers, emotion panel, theme switcher)

The frontend communicates with the backend `POST /api/chat` endpoint for each user message. The backend returns an `EmpathyResponse` including the reply text, fusion result, and safety signals.

## Requirements

- OS: Windows 10/11 (64-bit) – the code is cross-platform but provided scripts target Windows
- Python 3.10+
- Node.js 18+
- RAM: 8 GB minimum; 16 GB recommended if you enable heavier models or add audio/vision modalities

Optional hardware: microphone and webcam (future features)

## Setup & Run (Quick Start)

Clone the repo and open a terminal in the project root.

### Backend (Python)

1. Create and activate a virtual environment (recommended):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Provide a Groq API key (required for the empathy generator):

Create a `.env` file in `backend/` with the following content (replace with your key):

```text
EMPATHY_GROQ_API_KEY=your_groq_api_key_here
```

4. Start the backend:

```powershell
python main.py
```

The backend runs on `http://127.0.0.1:8000` by default.

### Frontend (React + Vite)

1. Install dependencies and start the dev server:

```powershell
cd frontend
npm install
npm run dev
```

2. Open the app in your browser at `http://localhost:5173` (Vite will print the exact port).

## API Reference

- GET `/api/health`
   - Returns: `{ status: 'ok', app: <app_name> }`

- POST `/api/chat`
   - Request body: `UserMessage` (see Data Models)
   - Response: `EmpathyResponse` with `reply_text`, `fusion`, optional modality scores, and `safety` signal

- GET `/api/config`
   - Returns runtime flags: feature toggles like `enable_voice` and `enable_face`

## Data Models

Primary Pydantic models are defined in `backend/schemas.py`. Key fields:

- `UserMessage`:
   - `text`: string (user message)
   - `enable_voice`, `enable_face`: booleans

- `EmotionScores` (per-modality):
   - `label`, `scores` (dict of emotion→probability), `confidence`, `modality`

- `FusionResult`:
   - `final_label`, `scores`, `contributing_modalities`, `mixed`

- `SafetySignal`:
   - `is_crisis`, `category`, `safety_message`

- `EmpathyResponse`:
   - `reply_text`, `fusion`, modality scores, and `safety`

## Important Implementation Notes

- The backend currently uses a text-only emotion model (`TextEmotionModel`) and intentionally stubs voice/face. The fusion engine is designed to accept these modalities when available.
- Empathic reply generation uses the Groq API via `groq` Python package. A valid `EMPATHY_GROQ_API_KEY` environment variable or `.env` entry is required. The code will fail to initialize the generator without a key.
- The safety detector is rule-based and should NOT be treated as a clinical tool. It only flags key phrases and returns a supportive safety message.

## Safety & Privacy

- This project runs locally and **does not** send your messages anywhere except to services you explicitly configure (Groq API) through an API key. If you do not set a Groq key, template-based responses will be used.
- The safety detector is a best-effort filter and is not a substitute for professional care. If the app detects crisis keywords it will include a gentle safety message in replies; always seek professional help for emergencies.

## Troubleshooting

- Backend fails to start with Groq errors:
   - Ensure `EMPATHY_GROQ_API_KEY` is set in `backend/.env` or as an environment variable.
   - Verify internet connectivity and that the Groq service is reachable.

- Frontend not updating after changes:
   - Restart Vite dev server. If HMR doesn't reflect changes, hard refresh the browser (Ctrl+Shift+R).

- Port collisions:
   - Vite will try another port automatically if `5173` is in use. Backend defaults to `8000`.

## Development Notes & Contributing

- The code aims to be simple and readable. If you want to extend modality support:
   - Implement `emotion_voice.py` and `emotion_face.py` and enable feature flags in `config.py`.
   - Ensure `frontend` toggles `enable_voice`/`enable_face` when implementing UI capture.

- If you add new dependencies, update `backend/requirements.txt` or `frontend/package.json` and include any setup steps here.

## Acknowledgements & Licenses

- Uses open-source libraries: FastAPI, Vite, React, Tailwind, Framer Motion, Zustand, Transformers, Torch, Groq SDK.
- This repo is a demonstration and not intended for production use.

---

If you'd like, I can also:

- Add a more detailed API examples section with `curl` and example JSON payloads.
- Create a `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md` for contributors.
- Add Dockerfiles for easier local setup.

Tell me what you'd like next.

```


