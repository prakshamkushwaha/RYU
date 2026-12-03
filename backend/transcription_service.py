import os
from faster_whisper import WhisperModel

_model = None
MODEL_SIZE = os.getenv('WHISPER_MODEL', 'small')
DEVICE = os.getenv('WHISPER_DEVICE', 'cpu')
COMPUTE_TYPE = os.getenv('WHISPER_COMPUTE_TYPE', 'int8')

def get_model():
    global _model
    if _model is None:
        print(f'Loading Faster-Whisper model: {MODEL_SIZE} ({DEVICE}/{COMPUTE_TYPE})')
        _model = WhisperModel(MODEL_SIZE, device=DEVICE, compute_type=COMPUTE_TYPE)
        print('Faster-Whisper model loaded.')
    return _model

def transcribe_audio(file_path: str):
    model = get_model()
    segments, info = model.transcribe(file_path, beam_size=5, vad_filter=False, language=None, condition_on_previous_text=False)
    rows, texts = [], []
    for segment in segments:
        text = segment.text.strip()
        if text:
            rows.append({'start': round(segment.start, 2), 'end': round(segment.end, 2), 'text': text})
            texts.append(text)
    return {'language': info.language, 'language_probability': round(info.language_probability, 3), 'duration': round(info.duration, 2), 'full_text': ' '.join(texts), 'segments': rows}
