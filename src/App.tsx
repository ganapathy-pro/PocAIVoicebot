import { VoiceTester } from "./components/VoiceTester";

export const App = () => {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>SpeechLLM Voice Tester</h1>
        <p className="subtitle">
          Record, send to your SpeechLLM backend, and listen to responses.
        </p>
      </header>
      <main className="app-main">
        <VoiceTester />
      </main>
      <footer className="app-footer">
        <span>Customize the API call in `src/api/speechClient.ts`.</span>
      </footer>
    </div>
  );
};

