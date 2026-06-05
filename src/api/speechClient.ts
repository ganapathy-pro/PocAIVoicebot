export interface SpeechClientConfig {
  /** Base URL of your SpeechLLM backend, e.g. http://localhost:8000 */
  baseUrl: string;
  /** Optional API key or token; leave empty if not needed or handled server-side. */
  apiKey?: string;
  /** Optional model identifier, if your backend supports multiple models. */
  modelId?: string;
  /** Optional system / initial prompt or instructions for the model. */
  systemPrompt?: string;
}

export interface SpeechResponse {
  /** Textual transcription or reply from the model. */
  text?: string;
  /**
   * Optional audio content from the model as a data URL (e.g. data:audio/wav;base64,...).
   * You can adjust this to match your backend contract.
   */
  audioDataUrl?: string;
}

/**
 * Sends recorded audio to your SpeechLLM backend.
 *
 * IMPORTANT: Adjust the URL, headers and response parsing to match your real API.
 */
export async function sendAudioToSpeechLLM(
  audioBlob: Blob,
  config: SpeechClientConfig
): Promise<SpeechResponse> {
  if (!config.baseUrl) {
    // Demo fallback if not yet wired to a real backend.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      text:
        "Demo response: configure `baseUrl` in the panel to call your real SpeechLLM backend."
    };
  }

  const url = `${config.baseUrl.replace(/\/$/, "")}/speechllm/chat`;

  const formData = new FormData();
  formData.append("audio", audioBlob, "recording.webm");
  if (config.modelId) formData.append("model", config.modelId);
  if (config.systemPrompt) formData.append("system_prompt", config.systemPrompt);

  const headers: HeadersInit = {};
  if (config.apiKey) {
    headers["Authorization"] = `Bearer ${config.apiKey}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: formData
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `SpeechLLM backend error (${res.status}): ${text || res.statusText}`
    );
  }

  // Expected JSON shape – adjust to match your backend:
  // { text: string; audio_data_url?: string; }
  const data = (await res.json()) as {
    text?: string;
    audio_data_url?: string;
  };

  return {
    text: data.text,
    audioDataUrl: data.audio_data_url
  };
}

