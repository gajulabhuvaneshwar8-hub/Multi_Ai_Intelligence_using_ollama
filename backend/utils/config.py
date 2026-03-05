import os

class Config:
    DEBUG = os.environ.get('DEBUG', 'True') == 'True'
    SECRET_KEY = os.environ.get('SECRET_KEY', 'change-me')
    OLLAMA_URL = "http://localhost:11434"