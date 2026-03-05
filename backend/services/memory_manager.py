class MemoryManager:
    """Simple in-memory conversation history.
    In a production system, this could be persisted to disk or a database."""
    def __init__(self):
        self.history = []  # list of (role, text)

    def add_user_message(self, text: str):
        self.history.append(('user', text))

    def add_assistant_message(self, text: str):
        self.history.append(('assistant', text))

    def get_history(self):
        return self.history

    def clear(self):
        self.history = []
