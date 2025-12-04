from typing import Dict

from transformers import pipeline
import torch

from schemas import EmotionScores


class TextEmotionModel:
    """
    Pre-trained emotion detection model from Hugging Face.
    
    Uses a fine-tuned transformer model specifically trained for emotion classification.
    Falls back to rule-based if model fails to load.
    """

    def __init__(self) -> None:
        self.model = None
        self.use_model = True
        
        try:
            # Use a pre-trained emotion model
            # This model is trained on emotion classification
            device = 0 if torch.cuda.is_available() else -1
            self.model = pipeline(
                "text-classification",
                model="j-hartmann/emotion-english-distilroberta-base",
                device=device,
                return_all_scores=True
            )
            print("[Emotion] Loaded pre-trained emotion model successfully.")
        except Exception as e:
            print(f"[Emotion] Could not load pre-trained model: {e}")
            print("[Emotion] Falling back to rule-based detection.")
            self.use_model = False
        
        # Keep rule-based as fallback
        # Basic vocab for different emotional tones.
        self.sad_words = [
            "sad",
            "upset",
            "down",
            "depressed",
            "hurt",
            "heartbroken",
            "cry",
            "crying",
            "rejected",
            "didnt get selected",
            "didn't get selected",
            "not selected",
            "failed",
            "failure",
            "lost my job",
            "lost the job",
            "job rejection",
            "got fired",
            "fired",
            "i wanna die",
            "want to die",
            "wanna die",
            "i want to die",
            "don't want to live",
            "no point",
            "hopeless",
            "nothing matters",
        ]
        self.anger_words = [
            "angry",
            "furious",
            "mad",
            "pissed",
            "annoyed",
            "frustrated",
            "rage",
            "hate",
        ]
        self.anxiety_words = [
            "anxious",
            "anxiety",
            "worried",
            "worry",
            "stressed",
            "stressing",
            "nervous",
            "panic",
            "panicking",
            "i wanna die",
            "want to die",
            "wanna die",
            "i want to die",
        ]
        self.fear_words = [
            "scared",
            "afraid",
            "terrified",
            "frightened",
            "fear",
        ]
        self.joy_words = [
            "happy",
            "glad",
            "excited",
            "relieved",
            "grateful",
            "thankful",
            "good news",
            "celebrate",
            "hey",  # Greetings are generally positive/neutral
            "hi",
            "hello",
            "good",
            "great",
            "awesome",
            "wonderful",
            "amazing",
        ]

    def _score_category(self, lowered: str, keywords: list[str]) -> float:
        score = 0.0
        for word in keywords:
            if word in lowered:
                score += 1.0
        return score

    def predict(self, text: str) -> EmotionScores:
        if not text or not text.strip():
            return EmotionScores(
                label="neutral",
                scores={"neutral": 1.0},
                confidence=1.0,
                modality="text",
            )

        # Try pre-trained model first
        if self.use_model and self.model:
            try:
                results = self.model(text)
                # Model returns list of dicts with 'label' and 'score'
                scores_dict = {item['label'].lower(): item['score'] for item in results[0]}
                
                # Map model labels to our emotion labels
                emotion_mapping = {
                    'joy': 'joy',
                    'sadness': 'sadness',
                    'anger': 'anger',
                    'fear': 'fear',
                    'surprise': 'surprise',
                    'disgust': 'anger',  # Map disgust to anger
                    'neutral': 'neutral',
                }
                
                # Convert model scores to our format
                mapped_scores: Dict[str, float] = {}
                for model_label, score in scores_dict.items():
                    our_label = emotion_mapping.get(model_label, 'neutral')
                    if our_label in mapped_scores:
                        mapped_scores[our_label] = max(mapped_scores[our_label], score)
                    else:
                        mapped_scores[our_label] = score
                
                # Normalize
                total = sum(mapped_scores.values())
                if total > 0:
                    scores = {k: v / total for k, v in mapped_scores.items()}
                    label = max(scores, key=scores.get)
                    confidence = scores[label]
                    
                    return EmotionScores(
                        label=label,
                        scores=scores,
                        confidence=confidence,
                        modality="text",
                    )
            except Exception as e:
                print(f"[Emotion] Model prediction failed: {e}, using rule-based fallback")

        # Fallback to rule-based detection
        lowered = text.lower()

        raw_scores: Dict[str, float] = {
            "sadness": self._score_category(lowered, self.sad_words),
            "anger": self._score_category(lowered, self.anger_words),
            "anxiety": self._score_category(lowered, self.anxiety_words),
            "fear": self._score_category(lowered, self.fear_words),
            "joy": self._score_category(lowered, self.joy_words),
        }

        total = sum(raw_scores.values())
        if total == 0:
            scores = {"neutral": 0.6, "joy": 0.4}
            return EmotionScores(
                label="neutral",
                scores=scores,
                confidence=0.6,
                modality="text",
            )

        scores: Dict[str, float] = {k: v / total for k, v in raw_scores.items()}
        label = max(scores, key=scores.get)
        confidence = scores[label]

        return EmotionScores(
            label=label,
            scores=scores,
            confidence=confidence,
            modality="text",
        )


