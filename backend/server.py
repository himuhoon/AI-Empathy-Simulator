from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from schemas import UserMessage, EmpathyResponse, EmotionScores
from emotion_text import TextEmotionModel
from fusion_engine import FusionEngine
from empathy_generator import EmpathyGenerator
from safety_detector import SafetyDetector
from config import settings


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global singletons – initial version uses only text modality.
text_model = TextEmotionModel()
fusion_engine = FusionEngine()
empathy_engine = EmpathyGenerator()
safety_detector = SafetyDetector()


@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok", "app": settings.app_name}


@app.post("/api/chat", response_model=EmpathyResponse)
def chat(message: UserMessage) -> EmpathyResponse:
    """
    Main text chat endpoint.

    v1: text-only emotion + fusion + empathy + safety.
    Voice and face will be added later when the frontend hooks are ready.
    """
    text_emotion: EmotionScores = text_model.predict(message.text)

    fusion = fusion_engine.fuse(text=text_emotion, voice=None, face=None)
    safety = safety_detector.analyze(message.text, fusion)

    # Only Groq - no fallbacks
    print("[Server] Using Groq API for response generation")
    response = empathy_engine.generate(
        user_text=message.text,
        fusion=fusion,
        text_emotion=text_emotion,
        safety=safety,
    )
    return response


@app.get("/api/config")
def get_config() -> dict:
    """Expose limited runtime flags to the frontend."""
    return {
        "app_name": settings.app_name,
        "enable_voice": settings.enable_voice,
        "enable_face": settings.enable_face,
    }


