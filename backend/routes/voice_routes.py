from flask import Blueprint, request, jsonify
from vosk import Model, KaldiRecognizer
import json
import queue
import threading
import pyaudio

voice_bp = Blueprint('voice', __name__)

# simple endpoint to transcribe audio bytes sent from frontend
@voice_bp.route('/api/voice/transcribe', methods=['POST'])
def transcribe():
    # expecting raw audio data (wav) in request.files['file']
    file_storage = request.files.get('file')
    if not file_storage:
        return jsonify({'error': 'No audio file provided'}), 400

    wf = file_storage.stream
    # you may want to use wave module to read frames
    try:
        model = Model("models/vosk")  # path to vosk model
    except Exception as e:
        return jsonify({'error': f"Vosk model error: {e}"}), 500
    rec = KaldiRecognizer(model, 16000)
    results = []

    while True:
        data = wf.read(4000)
        if len(data) == 0:
            break
        if rec.AcceptWaveform(data):
            results.append(json.loads(rec.Result()))
    results.append(json.loads(rec.FinalResult()))
    text = "".join(r.get('text', '') for r in results)
    return jsonify({'text': text})

# optional TTS endpoints could be added
