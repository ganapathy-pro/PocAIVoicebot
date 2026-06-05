import { useEffect, useRef, useState } from "react";
import {
  sendAudioToSpeechLLM,
  type SpeechClientConfig,
  type SpeechResponse
} from "../api/speechClient";

type RecorderState = "idle" | "recording" | "processing";

export const VoiceTester = () => {
  const [recorderState, setRecorderState] = useState<RecorderState>("idle");
  const [error, setError] = useState<string | null>(null);

  const [config, setConfig] = useState<SpeechClientConfig>({
    baseUrl: import.meta.env.VITE_BACKEND_URL ?? "",
    apiKey: "",
    modelId: import.meta.env.VITE_DEFAULT_MODEL ?? "qwen2.5:7b",
    systemPrompt: ""
  });

  const [response, setResponse] = useState<SpeechResponse | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const lastBlobRef = useRef<Blob | null>(null);

  const [supportsRecording, setSupportsRecording] = useState(true);

  useEffect(() => {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      setSupportsRecording(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [recordedUrl]);

  const startRecording = async () => {
    setError(null);
    setResponse(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeTypeOptions = ["audio/webm;codecs=opus", "audio/webm", ""];
      let mimeType = "";
      for (const candidate of mimeTypeOptions) {
        if (!candidate || MediaRecorder.isTypeSupported(candidate)) {
          mimeType = candidate;
          break;
        }
      }

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error", event);
        setError("Recording error – please try again or check microphone permissions.");
        setRecorderState("idle");
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        lastBlobRef.current = blob;

        if (recordedUrl) {
          URL.revokeObjectURL(recordedUrl);
        }
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);

        stream.getTracks().forEach((t) => t.stop());
        setRecorderState("idle");
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecorderState("recording");
    } catch (err) {
      console.error(err);
      setError(
        "Could not start recording. Check browser permissions and that a microphone is available."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recorderState === "recording") {
      setRecorderState("processing");
      mediaRecorderRef.current.stop();
    }
  };

  const sendToModel = async () => {
    if (!lastBlobRef.current) {
      setError("No recording available. Record something first.");
      return;
    }

    setIsSending(true);
    setError(null);
    setResponse(null);

    try {
      const res = await sendAudioToSpeechLLM(lastBlobRef.current, config);
      setResponse(res);

      if (res.audioDataUrl) {
        // Nothing else needed – browser audio element can play data URLs directly.
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to reach SpeechLLM backend.");
    } finally {
      setIsSending(false);
    }
  };

  const updateConfig = (patch: Partial<SpeechClientConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="voice-tester">
      <section className="panel">
        <h2>1. Configure backend</h2>
        <div className="field-grid">
          <label className="field">
            <span>Backend base URL</span>
            <input
              type="text"
              placeholder="e.g. http://localhost:8000"
              value={config.baseUrl}
              onChange={(e) => updateConfig({ baseUrl: e.target.value })}
            />
          </label>

          <label className="field">
            <span>API key (optional)</span>
            <input
              type="password"
              placeholder="Only if your backend requires it"
              value={config.apiKey ?? ""}
              onChange={(e) => updateConfig({ apiKey: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Model ID (optional)</span>
            <input
              type="text"
              placeholder="e.g. gpt-4o-realtime, my-speech-model"
              value={config.modelId ?? ""}
              onChange={(e) => updateConfig({ modelId: e.target.value })}
            />
          </label>

          <label className="field field-wide">
            <span>System / initial prompt (optional)</span>
            <textarea
              rows={2}
              placeholder="e.g. You are a helpful assistant that answers via voice."
              value={config.systemPrompt ?? ""}
              onChange={(e) => updateConfig({ systemPrompt: e.target.value })}
            />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>2. Record audio</h2>
        {!supportsRecording && (
          <p className="alert">
            This browser does not support in-browser recording. Try a recent Chrome, Edge, or
            Firefox.
          </p>
        )}
        <div className="record-controls">
          <button
            className={`btn ${recorderState === "recording" ? "btn-danger" : "btn-primary"}`}
            onClick={
              recorderState === "recording" ? stopRecording : startRecording
            }
            disabled={!supportsRecording || recorderState === "processing"}
          >
            {recorderState === "recording" ? "Stop recording" : "Start recording"}
          </button>
          <span className={`status-badge status-${recorderState}`}>
            {recorderState === "idle" && "Idle"}
            {recorderState === "recording" && "Recording…"}
            {recorderState === "processing" && "Processing…"}
          </span>
        </div>

        {recordedUrl && (
          <div className="audio-preview">
            <span>Last recording:</span>
            <audio controls src={recordedUrl} />
          </div>
        )}
      </section>

      <section className="panel">
        <h2>3. Send to SpeechLLM</h2>
        <div className="send-row">
          <button
            className="btn btn-accent"
            onClick={sendToModel}
            disabled={isSending || !lastBlobRef.current}
          >
            {isSending ? "Sending…" : "Send recording"}
          </button>
          {!lastBlobRef.current && (
            <span className="hint">Record something first to enable this button.</span>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {response && (
          <div className="response-section">
            {response.text && (
              <div className="response-text">
                <h3>Model text response</h3>
                <p>{response.text}</p>
              </div>
            )}
            {response.audioDataUrl && (
              <div className="response-audio">
                <h3>Model audio response</h3>
                <audio controls src={response.audioDataUrl} />
              </div>
            )}
            {!response.text && !response.audioDataUrl && (
              <p className="hint">
                Backend returned an empty response. Check the API implementation in
                `src/api/speechClient.ts`.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

