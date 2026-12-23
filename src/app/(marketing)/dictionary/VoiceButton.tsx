"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";

// The browser's own speech recognition (Web Speech API). TypeScript has no types for it.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone is blocked. Allow it from the address bar and try again.",
  "audio-capture": "No microphone was found.",
  network: "Voice typing needs an internet connection.",
  "no-speech": "Nothing was heard. Tap Speak and try again.",
};

/** Writes spoken English after `start`, calling onText with the whole new text as words arrive. */
export function VoiceButton({ text, start, onText }: { text: string; start: string; onText: (text: string) => void }) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => !!recognitionClass(),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const session = useRef<Recognition | null>(null);
  const written = useRef(text);

  // Typing or picking an example while the microphone is on ends the dictation.
  useEffect(() => {
    if (session.current && text !== written.current) {
      session.current.onresult = null;
      session.current.abort();
    }
  }, [text]);

  useEffect(() => () => session.current?.abort(), []);

  if (!supported)
    return (
      <p className="border-t px-4 py-2.5 text-xs text-muted-foreground">
        Voice typing works in Chrome, Edge, Safari and Samsung Internet. In this browser, please type your text.
      </p>
    );

  function toggle() {
    if (session.current) return session.current.stop();
    const Recognizer = recognitionClass();
    if (!Recognizer) return;
    const recognition = new Recognizer();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    // Android Chrome repeats words in continuous mode, so there it takes one sentence per tap.
    recognition.continuous = !/Android/i.test(navigator.userAgent);
    written.current = text;
    recognition.onresult = (e) => {
      const spoken = Array.from(e.results, (result) => result[0].transcript.trim()).join(" ").trim();
      written.current = [start.trim(), spoken].filter(Boolean).join(" ").slice(0, 2000);
      onText(written.current);
    };
    recognition.onerror = (e) => {
      if (e.error !== "aborted") setError(ERRORS[e.error] ?? "Voice typing stopped. Please try again.");
    };
    recognition.onend = () => {
      session.current = null;
      setListening(false);
    };
    setError("");
    try {
      recognition.start();
    } catch {
      return setError("Voice typing could not start. Please try again.");
    }
    session.current = recognition;
    setListening(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-4 py-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-sm font-medium",
          listening ? "bg-destructive text-white" : "hover:bg-muted",
        )}
      >
        {listening ? <Square className="size-4" /> : <Mic className="size-4" />}
        {listening ? "Stop" : "Speak"}
      </button>
      <p role="status" className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
        {error || (listening ? "Listening. Speak in English." : "English only. Your browser's voice service processes the audio.")}
      </p>
    </div>
  );
}
