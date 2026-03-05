class ModelRouter:
    """Always route to the mistral model for simplicity."""
    def route(self, prompt: str):
        return ['mistral']
