## SpeechLLM Voice Frontend

A small React + Vite frontend plus a **Whisper + Ollama + TTS backend** for testing local speech AI on an Acer Predator (RTX 4090) from a Mac browser over WiFi.

### Quick start from GitHub

**1. Clone on your Acer (Windows + GPU backend)**

```powershell
git clone https://github.com/ganapathy-pro/PocAIVoicebot.git
cd PocAIVoicebot\backend
Set-ExecutionPolicy -Scope Process Bypass
.\setup-acer.ps1
.\start-server.ps1
```

Note the LAN URL printed (e.g. `http://192.168.1.42:8000`).

**2. Clone on your Mac (frontend UI)**

```bash
git clone https://github.com/ganapathy-pro/PocAIVoicebot.git
cd PocAIVoicebot
npm install
cp .env.example .env
# edit .env → VITE_BACKEND_URL=http://<acer-ip>:8000
npm run dev
```

Open `http://localhost:5173`, record audio, and send to the Acer backend.

See [`backend/README-backend.md`](backend/README-backend.md) for full backend setup and troubleshooting.

---

### 1. Install and run (Mac frontend only)

```bash
cd PocAIVoicebot
npm install
npm run dev
```

Then open the printed URL (by default `http://localhost:5173`) in a modern browser (Chrome, Edge, Firefox).

### 2. Configure your SpeechLLM backend

The UI has a **"Configure backend"** panel where you can set:

- **Backend base URL** – e.g. `http://localhost:8000`
- **API key (optional)** – only if your backend requires it
- **Model ID (optional)** – if your backend supports multiple models
- **System / initial prompt** – sent along with the audio if your backend supports it

The actual request logic is in:

- `src/api/speechClient.ts`

By default it:

- Sends a `POST` request to:  
  `POST {baseUrl}/speechllm/chat`
- Uses `multipart/form-data` with fields:
  - `audio` – the recorded audio (`recording.webm`)
  - `model` – the selected model ID (if provided)
  - `system_prompt` – the system prompt (if provided)
- Expects JSON in the shape:
  - `{ "text": string, "audio_data_url"?: string }`
    - where `audio_data_url` is something like `data:audio/wav;base64,...`

> **Adjust this file** to match your actual SpeechLLM / Speech LLM API contract.

### 3. Recording and sending audio

1. **Allow microphone access** when the browser asks.
2. Click **"Start recording"**, speak, then click **"Stop recording"**.
3. You’ll see a **"Last recording"** audio player.
4. Click **"Send recording"** to send it to your backend.
5. The **"Model text response"** and/or **"Model audio response"** panels will show the result.

### 4. Wiring to your own SpeechLLM models

To connect real models:

1. Point the frontend at your backend:
   - Enter your backend URL into **Backend base URL** in the UI, _or_
   - Hard-code it in `src/api/speechClient.ts`.
2. Update `sendAudioToSpeechLLM` in `src/api/speechClient.ts`:
   - Change the request URL and HTTP method as needed.
   - Adjust headers (e.g. `Authorization`) or query params.
   - Parse the backend response and map it to:
     - `text` (string)
     - `audioDataUrl` (string, if you want to play audio directly in the browser)

If `baseUrl` is left empty, the app will return a **demo text response** without calling any backend, so you can test the UI.

### 5. Local deployment (Mac frontend + Acer backend)

This repo includes a **Whisper + Ollama + TTS backend** in [`backend/`](backend/README-backend.md) for your Acer Predator (RTX 4090).

**On Acer (Windows):**

```powershell
cd path\to\PocAIVoicebot\backend
Set-ExecutionPolicy -Scope Process Bypass
.\setup-acer.ps1
.\start-server.ps1
```

`start-server.ps1` prints your LAN IP (e.g. `http://192.168.1.42:8000`).

**On Mac (this machine):**

```bash
cd PocAIVoicebot
npm install
npm run dev
```

Open `http://localhost:5173` and set **Backend base URL** to the Acer LAN URL, or copy `.env.example` to `.env`:

```bash
cp .env.example .env
# edit VITE_BACKEND_URL=http://<acer-ip>:8000
```

Verify connectivity:

```bash
curl http://<acer-ip>:8000/health
```

### 6. Notes / limitations

- The backend runs on your Acer; the frontend runs in your Mac browser and calls it over WiFi.
- For security, avoid exposing secret API keys directly in frontend code in production; instead, proxy through a secure backend and keep keys server-side.
- Tested with a recent Chromium-based browser is recommended for the best audio recording support.

