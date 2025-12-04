from typing import Dict, List, Optional
from pydantic import BaseModel


class EmotionScores(BaseModel):
    """Per-modality emotion probabilities."""

    label: str
    scores: Dict[str, float]
    confidence: float
    modality: str


class FusionResult(BaseModel):
    """Final fused emotional state from text, voice, and face."""

    final_label: str
    scores: Dict[str, float]
    contributing_modalities: List[str]
    mixed: bool = False


class UserMessage(BaseModel):
    """Incoming user message from the frontend."""

    text: str
    conversation_id: Optional[str] = None
    enable_voice: bool = False
    enable_face: bool = False


class SafetySignal(BaseModel):
    is_crisis: bool = False
    category: Optional[str] = None
    safety_message: Optional[str] = None


class EmpathyResponse(BaseModel):
    """Full response object returned to the frontend chat."""

    reply_text: str
    fusion: FusionResult
    text_emotion: Optional[EmotionScores] = None
    voice_emotion: Optional[EmotionScores] = None
    face_emotion: Optional[EmotionScores] = None
    safety: SafetySignal


