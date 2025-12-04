from typing import Optional

from schemas import EmotionScores, FusionResult


class FusionEngine:
    """
    Simple, explainable fusion of text, voice, and face emotion scores.

    Strategy:
    - Only consider modalities that are provided (not None).
    - Weighted average of probabilities per emotion.
    - If there is strong disagreement, mark the result as mixed.
    """

    def __init__(self, text_weight: float = 0.5, voice_weight: float = 0.3, face_weight: float = 0.2):
        self.text_weight = text_weight
        self.voice_weight = voice_weight
        self.face_weight = face_weight

    def fuse(
        self,
        text: Optional[EmotionScores],
        voice: Optional[EmotionScores],
        face: Optional[EmotionScores],
    ) -> FusionResult:
        weights = {}
        if text is not None:
            weights["text"] = self.text_weight
        if voice is not None:
            weights["voice"] = self.voice_weight
        if face is not None:
            weights["face"] = self.face_weight

        if not weights:
            # Fallback when nothing is available
            return FusionResult(
                final_label="neutral",
                scores={"neutral": 1.0},
                contributing_modalities=[],
                mixed=False,
            )

        total_weight = sum(weights.values()) or 1.0
        for k in list(weights.keys()):
            weights[k] /= total_weight

        combined: dict[str, float] = {}

        def add_scores(scores: EmotionScores, w: float) -> None:
            for label, prob in scores.scores.items():
                combined[label] = combined.get(label, 0.0) + prob * w

        if text is not None:
            add_scores(text, weights["text"])
        if voice is not None:
            add_scores(voice, weights["voice"])
        if face is not None:
            add_scores(face, weights["face"])

        # Normalise
        total_prob = sum(combined.values()) or 1.0
        for k in list(combined.keys()):
            combined[k] /= total_prob

        sorted_labels = sorted(combined.items(), key=lambda x: x[1], reverse=True)
        final_label, final_prob = sorted_labels[0]
        mixed = False
        if len(sorted_labels) > 1:
            second_prob = sorted_labels[1][1]
            if second_prob > 0.35 and (final_prob - second_prob) < 0.2:
                mixed = True

        contributing = [m for m in ["text", "voice", "face"] if m in weights]

        return FusionResult(
            final_label=final_label,
            scores=combined,
            contributing_modalities=contributing,
            mixed=mixed,
        )


