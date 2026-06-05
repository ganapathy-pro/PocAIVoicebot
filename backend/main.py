import base64
import os
import subprocess
import tempfile
from pathlib import Path

import edge_tts
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from faster_whisper import WhisperModel

load_dotenv()

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "qwen2.5:7b")
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "large-v3")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cuda")
WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "float16")
FFMPEG_BIN = os.getenv("FFMPEG_BIN", "ffmpeg")
ENABLE_TTS = os.getenv("ENABLE_TTS", "true").lower() == "true"
TTS_VOICE = os.getenv("TTS_VOICE", "en-US-AriaNeural")

app = FastAPI(title="SpeechLLM Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

whisper = WhisperModel(
    WHISPER_MODEL,
    device=WHISPER_DEVICE,
    compute_type=WHISPER_COMPUTE_TYPE,
)


def webm_to_wav(src: Path, dst: Path) -> None:
    ffmpeg_cmd = FFMPEG_BIN if FFMPEG_BIN else "ffmpeg"
    subprocess.run(
        [ffmpeg_cmd, "-y", "-i", str(src), "-ar", "16000", "-ac", "1", str(dst)],
        check=True,
        capture_output=True,
    )


async def ollama_chat(model: str, system_prompt: str, user_text: str) -> str:
    payload = {
        "model": model,
        "stream": False,
        "messages": [
            {
                "role": "system",
                "content": system_prompt or "You are a helpful assistant.",
            },
            {"role": "user", "content": user_text},
        ],
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(f"{OLLAMA_URL}/api/chat", json=payload)
        response.raise_for_status()
        return response.json()["message"]["content"]


async def synthesize_wav_data_url(text: str) -> str:
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
        mp3_path = Path(tmp.name)
    await edge_tts.Communicate(text, TTS_VOICE).save(str(mp3_path))
    audio_b64 = base64.b64encode(mp3_path.read_bytes()).decode("ascii")
    mp3_path.unlink(missing_ok=True)
    return f"data:audio/mpeg;base64,{audio_b64}"


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/speechllm/chat")
async def speechllm_chat(
    audio: UploadFile = File(...),
    model: str = Form(default=DEFAULT_MODEL),
    system_prompt: str = Form(default=""),
):
    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        webm_path = td_path / "input.webm"
        wav_path = td_path / "input.wav"

        webm_path.write_bytes(await audio.read())
        webm_to_wav(webm_path, wav_path)

        segments, _ = whisper.transcribe(str(wav_path), beam_size=5)
        transcript = " ".join(segment.text.strip() for segment in segments).strip()
        if not transcript:
            return {"text": "(No speech detected.)"}

        reply = await ollama_chat(model or DEFAULT_MODEL, system_prompt, transcript)

        result: dict[str, str] = {"text": reply}
        if ENABLE_TTS and reply:
            result["audio_data_url"] = await synthesize_wav_data_url(reply)
        return result
