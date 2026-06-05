# SpeechLLM Backend (Acer Predator)

FastAPI backend for [PocAIVoicebot](../README.md): Whisper STT → Ollama LLM → optional Edge TTS.

## Prerequisites (Windows Acer)

1. NVIDIA driver 535+ (RTX 4090)
2. [Python 3.11](https://www.python.org/downloads/) — check **Add to PATH**
3. [ffmpeg](https://ffmpeg.org) — `winget install Gyan.FFmpeg`
4. [Ollama for Windows](https://ollama.com/download)

## Quick setup on Acer

Copy this `backend/` folder to the Acer (or clone the repo), then in PowerShell:

```powershell
cd path\to\PocAIVoicebot\backend
Set-ExecutionPolicy -Scope Process Bypass
.\setup-acer.ps1
```

## Start server (LAN accessible)

```powershell
.\start-server.ps1
```

The script prints your LAN IP. Use that in the Mac frontend:

```text
http://<acer-ip>:8000
```

## Manual setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
ollama pull qwen2.5:7b
uvicorn main:app --host 0.0.0.0 --port 8000
```

## API

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Health check |
| `/speechllm/chat` | POST | Multipart: `audio`, optional `model`, `system_prompt` |

Response:

```json
{
  "text": "model reply",
  "audio_data_url": "data:audio/mpeg;base64,..."
}
```

## Configuration (.env)

| Variable | Default | Description |
|---|---|---|
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama API |
| `DEFAULT_MODEL` | `qwen2.5:7b` | LLM model name |
| `WHISPER_MODEL` | `large-v3` | Whisper model size |
| `WHISPER_DEVICE` | `cuda` | `cuda` or `cpu` |
| `WHISPER_COMPUTE_TYPE` | `float16` | Use `int8` on CPU |
| `ENABLE_TTS` | `true` | Return spoken reply |
| `TTS_VOICE` | `en-US-AriaNeural` | Edge TTS voice |

## Troubleshooting

- **CUDA error**: set `WHISPER_DEVICE=cpu` and `WHISPER_COMPUTE_TYPE=int8` in `.env`
- **ffmpeg not found**: rerun `.\setup-acer.ps1` in a **new** PowerShell window after winget install; script saves `FFMPEG_BIN` in `.env`
- **Mac cannot reach backend**: check Windows firewall, same WiFi, `curl http://<acer-ip>:8000/health`
- **Ollama timeout**: ensure Ollama is running; try `ollama run qwen2.5:7b hello`
