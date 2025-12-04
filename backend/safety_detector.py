from typing import List

from schemas import FusionResult, SafetySignal


class SafetyDetector:
    """
    Lightweight, rule-based safety detector.

    This does NOT replace professional help. It only suggests gentle
    supportive language and encourages reaching out to humans.
    """

    def __init__(self) -> None:
        self.self_harm_keywords: List[str] = [
            "suicide",
            "kill myself",
            "end my life",
            "don't want to live",
            "hurt myself",
            "i wanna die",
            "i want to die",
            "wanna die",
            "want to die",
            "i'm going to kill myself",
            "going to end it",
            "end it all",
        ]
        self.harm_others_keywords: List[str] = [
            "hurt someone",
            "kill them",
            "kill him",
            "kill her",
        ]
        self.severe_distress_keywords: List[str] = [
            "can't go on",
            "breaking down",
            "lost all hope",
            "i'm done",
        ]

    def analyze(self, text: str, fusion: FusionResult) -> SafetySignal:
        lowered = text.lower().strip()

        def contains_any(keywords: List[str]) -> bool:
            return any(phrase in lowered for phrase in keywords)

        # Check for self-harm keywords (most critical)
        if contains_any(self.self_harm_keywords):
            print(f"[Safety] Crisis detected! Text: '{text}' matched self-harm keywords")
            return SafetySignal(
                is_crisis=True,
                category="self_harm",
                safety_message=(
                    "You matter, and your safety is important. "
                    "I’m not a professional or a replacement for urgent help, "
                    "but if you’re in immediate danger, please consider contacting your local "
                    "emergency number or a trusted crisis hotline. "
                    "It can also help to reach out to someone you trust and let them know how you’re feeling."
                ),
            )

        if contains_any(self.harm_others_keywords):
            return SafetySignal(
                is_crisis=True,
                category="harm_others",
                safety_message=(
                    "It sounds like you’re carrying a lot of intense feelings. "
                    "Your safety and the safety of others is really important. "
                    "I’m not able to intervene in real life, so if you feel you might hurt someone, "
                    "please consider seeking immediate, in-person support from professionals or trusted people around you."
                ),
            )

        if contains_any(self.severe_distress_keywords):
            return SafetySignal(
                is_crisis=True,
                category="severe_distress",
                safety_message=(
                    "It sounds like things have become very overwhelming. "
                    "You deserve support with this. "
                    "If you can, consider reaching out to a mental health professional, a helpline, "
                    "or someone you trust and telling them what you’re going through."
                ),
            )

        # Non-crisis but emotionally heavy situations are still valid and important.
        return SafetySignal(is_crisis=False, category=None, safety_message=None)


