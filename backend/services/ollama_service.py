import requests
from utils.config import Config


class OllamaService:
    def __init__(self, base_url: str = None):
        self.base_url = (base_url or Config.OLLAMA_URL).rstrip('/')

    def generate(self, model: str, prompt: str) -> str:
        url = f"{self.base_url}/api/generate"
        payload = {"model": model, "prompt": prompt, "stream": False}

        try:
            resp = requests.post(url, json=payload, timeout=60)
            resp.raise_for_status()
            data = resp.json()

            if isinstance(data, dict):
                if 'response' in data and isinstance(data['response'], str):
                    return data['response']
                if 'text' in data and isinstance(data['text'], str):
                    return data['text']

                if 'results' in data and isinstance(data['results'], list) and data['results']:
                    first = data['results'][0]
                    if isinstance(first, dict):
                        if 'text' in first and isinstance(first['text'], str):
                            return first['text']
                        if 'content' in first and isinstance(first['content'], str):
                            return first['content']

                if 'choices' in data and isinstance(data['choices'], list) and data['choices']:
                    choice = data['choices'][0]
                    if isinstance(choice, dict):
                        if 'text' in choice and isinstance(choice['text'], str):
                            return choice['text']
                        if 'message' in choice and isinstance(choice['message'], dict):
                            msg = choice['message']
                            if 'content' in msg and isinstance(msg['content'], str):
                                return msg['content']

                for v in data.values():
                    if isinstance(v, str) and v.strip():
                        return v

                return str(data)

            return str(data)

        except requests.RequestException as e:
            raise RuntimeError(f'Ollama request failed: {e}')
        except ValueError:
            raise RuntimeError('Invalid JSON from Ollama')
