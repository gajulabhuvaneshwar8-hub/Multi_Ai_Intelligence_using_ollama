from collections import Counter

class FusionEngine:
    """Combine multiple model outputs into a single coherent answer with a confidence score."""
    def fuse(self, responses: dict):
        # responses: {model: text}
        # convert all responses to string representation and strip
        texts = [str(v).strip() for v in responses.values()]
        # remove duplicates while preserving order
        unique = list(dict.fromkeys(texts))
        merged = "\n\n".join(unique)
        # simple confidence: fraction of models agreeing on first answer
        if len(unique) == 0:
            score = 0.0
        else:
            counts = Counter(texts)
            top = counts.most_common(1)[0][1]
            score = top / len(texts)
        return {
            'merged': merged,
            'confidence': score,
            'details': responses
        }
