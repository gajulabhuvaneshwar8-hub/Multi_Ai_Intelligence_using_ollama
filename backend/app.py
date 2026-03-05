from flask import Flask, request, jsonify, render_template
from services.ollama_service import OllamaService
from utils.config import Config


# Create app and point templates/static to frontend folders if present
def create_app():
    app = Flask(__name__, template_folder='../frontend/templates', static_folder='../frontend/static')
    app.config.from_object(Config)
    return app


app = create_app()
ollama = OllamaService()


@app.route('/api/chat', methods=['POST'])
def api_chat():
    try:
        data = request.get_json(force=True) or {}
    except Exception:
        return jsonify({'error': 'Invalid JSON'}), 400

    message = data.get('message')
    print('User message:', message)

    if not message or not isinstance(message, str):
        return jsonify({'error': 'No message provided'}), 400

    try:
        # Direct single-model call to mistral via Ollama
        reply = ollama.generate('mistral', message)
        return jsonify({'response': reply})
    except Exception as e:
        print('Error in /api/chat:', e)
        return jsonify({'error': str(e)}), 500


@app.route('/', methods=['GET'])
def index():
    try:
        return render_template('index.html')
    except Exception as e:
        # If template not found, return simple hint page
        return (
            '<html><body><h1>Jarvis UI</h1>'
            '<p>UI not found in templates. Check frontend/templates/index.html</p>'
            '</body></html>'
        ), 200


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000)
