from flask import Blueprint, request, jsonify
from services.ollama_service import OllamaService
from services.model_router import ModelRouter
from services.fusion_engine import FusionEngine
from services.memory_manager import MemoryManager

chat_bp = Blueprint("chat", __name__)

ollama = OllamaService()
router = ModelRouter()
fusion = FusionEngine()
memory = MemoryManager()

@chat_bp.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()
    prompt = data.get("message")

    if not prompt:
        return jsonify({"error": "No message provided"}), 400

    memory.add_user_message(prompt)

    models = router.route(prompt)

    responses = {}

    for model in models:
        try:
            responses[model] = ollama.generate(model, prompt)
        except Exception as e:
            responses[model] = f"Error: {str(e)}"

    fused = fusion.fuse(responses)

    memory.add_assistant_message(fused["merged"])

    return jsonify({
        "response": fused["merged"],
        "confidence": fused["confidence"],
        "models": responses
    })