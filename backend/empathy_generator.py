from typing import Optional
import json
import os

try:
    from groq import Groq
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False
    raise ImportError("Groq package is required. Install it with: pip install groq")

from config import settings
from schemas import EmpathyResponse, FusionResult, EmotionScores, SafetySignal


class EmpathyGenerator:
    """
    Groq-powered empathy engine.
    
    Uses Groq API exclusively for natural, empathetic responses.
    No fallbacks - requires valid Groq API key.
    """

    def __init__(self, default_intensity: float = 0.7):
        self.default_intensity = default_intensity
        self._groq_client = None
        
        # Initialize Groq (required - no fallbacks)
        if not GROQ_AVAILABLE:
            raise ImportError("Groq package is required. Install it with: pip install groq")
        
        api_key = settings.groq_api_key or os.getenv("EMPATHY_GROQ_API_KEY")
        print(f"[Groq] API key found: {'Yes' if api_key else 'No'}")
        
        if not api_key:
            raise ValueError(
                "Groq API key is required! "
                "Set it in backend/.env file as: EMPATHY_GROQ_API_KEY=your_key_here "
                "Or get a free key from: https://console.groq.com/"
            )
        
        try:
            self._groq_client = Groq(api_key=api_key)
            print("[Groq] API initialized successfully and ready to make calls.")
        except Exception as e:
            print(f"[Groq] ERROR: Could not initialize Groq: {e}")
            import traceback
            traceback.print_exc()
            raise RuntimeError(f"Failed to initialize Groq API. Check your API key: {e}")

    def generate(
        self,
        user_text: str,
        fusion: FusionResult,
        text_emotion: Optional[EmotionScores],
        safety: SafetySignal,
    ) -> EmpathyResponse:
        """
        Use Groq API to generate an empathetic response.
        No fallbacks - will raise exception if API fails.
        """
        if not self._groq_client:
            raise RuntimeError("Groq client not initialized. Check your API key in .env file.")

        system_prompt = (
            "You're a real friend talking to someone you care about. "
            "Be natural, warm, and human - like texting a close friend. "
            "Keep it short (1-2 sentences max). "
            "If they're hurting, be there for them. If they're happy, match their vibe. "
            "Don't be formal or therapist-like. Just be a real person who cares."
        )

        # Handle crisis situations with extra care
        if safety.is_crisis:
            print(f"[Empathy] Crisis detected: {safety.category}, message: {safety.safety_message}")
            emotion_context = "This is a serious situation. Be supportive, caring, and encourage them to reach out to someone they trust or a crisis hotline. Be genuine and human, not clinical."
            safety_note = f"\n\nIMPORTANT SAFETY NOTE: {safety.safety_message}" if safety.safety_message else ""
        else:
            safety_note = ""
            if fusion.final_label in ["sadness", "anger", "anxiety", "fear"]:
                emotion_context = f"They're feeling {fusion.final_label}. Be there for them, listen, and help them feel a bit better if you can."
            elif fusion.final_label == "joy":
                emotion_context = "They're in a good mood. Match their energy and keep it positive."
            else:
                emotion_context = "Just a normal conversation. Be friendly and natural."

        user_prompt = (
            f"They said: \"{user_text}\"\n\n"
            f"Context: {emotion_context}{safety_note}\n\n"
            "Respond like a real friend would - short, natural, caring. 1-2 sentences max. Be human."
        )

        try:
            print(f"[Groq] Making API call for: {user_text[:50]}...")
            response = self._groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",  # Current Groq model (replacement for decommissioned models)
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.9,  # Higher temperature for more natural, varied responses
                max_tokens=150,  # Shorter responses
            )
            
            reply_text = response.choices[0].message.content.strip() if response.choices and response.choices[0].message.content else ""
            
            if not reply_text:
                raise ValueError("Empty response from Groq")
            
            print(f"[Groq] API call successful. Response length: {len(reply_text)}")
                
        except Exception as e:
            print(f"[Groq] API error: {e}")
            print(f"[Groq] Error type: {type(e).__name__}")
            import traceback
            traceback.print_exc()
            raise RuntimeError(f"Groq API call failed: {str(e)}. Please check your API key in .env file.")

        return EmpathyResponse(
            reply_text=reply_text,
            fusion=fusion,
            text_emotion=text_emotion,
            voice_emotion=None,
            face_emotion=None,
            safety=safety,
        )

