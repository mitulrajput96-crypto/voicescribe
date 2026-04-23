import type { LanguageCode, TranscriptEntry } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionState {
  isListening: boolean;
  interimText: string;
  entries: TranscriptEntry[];
  error: string | null;
  isSupported: boolean;
}

interface SpeechRecognitionControls {
  start: () => void;
  stop: () => void;
  clear: () => void;
  setLanguage: (lang: LanguageCode) => void;
  language: LanguageCode;
}

type UseSpeechRecognitionResult = SpeechRecognitionState &
  SpeechRecognitionControls;

// Web Speech API type declarations
interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultItem;
}

interface SpeechRecognitionResultList {
  length: number;
  resultIndex: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionConstructor;
    webkitSpeechRecognition: SpeechRecognitionConstructor;
  }
}

export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<LanguageCode>("en-US");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const entryIdRef = useRef(0);

  const SpeechRecognitionCtor =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported =
    SpeechRecognitionCtor !== null && SpeechRecognitionCtor !== undefined;

  const initRecognition = useCallback((): SpeechRecognitionInstance | null => {
    if (!SpeechRecognitionCtor) return null;

    const rec = new SpeechRecognitionCtor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = language;

    rec.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let finalChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript;
        } else {
          interim += transcript;
        }
      }

      setInterimText(interim);

      if (finalChunk.trim()) {
        const id = `entry-${++entryIdRef.current}`;
        setEntries((prev) => [
          ...prev,
          {
            id,
            interimText: "",
            finalText: finalChunk.trim(),
            timestamp: Date.now(),
            language,
          },
        ]);
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech") return;
      if (event.error === "aborted") return;
      const messages: Record<string, string> = {
        "not-allowed":
          "Microphone access denied. Please allow microphone permission and try again.",
        "audio-capture":
          "No microphone found. Please connect a microphone and try again.",
        network: "Network error. Please check your connection.",
        "service-not-allowed": "Speech recognition service is not available.",
      };
      setError(messages[event.error] ?? `Recognition error: ${event.error}`);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening((prev) => {
        if (prev) {
          // Auto-restart if still meant to be listening
          try {
            rec.start();
            return true;
          } catch {
            return false;
          }
        }
        return false;
      });
    };

    return rec;
  }, [SpeechRecognitionCtor, language]);

  const start = useCallback(() => {
    setError(null);
    setInterimText("");

    const rec = initRecognition();
    if (!rec) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      rec.start();
      recognitionRef.current = rec;
      setIsListening(true);
    } catch {
      setError("Failed to start speech recognition. Please try again.");
    }
  }, [initRecognition]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimText("");
  }, []);

  const clear = useCallback(() => {
    stop();
    setEntries([]);
    setInterimText("");
    setError(null);
  }, [stop]);

  // Stop on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isListening,
    interimText,
    entries,
    error,
    isSupported,
    start,
    stop,
    clear,
    setLanguage,
    language,
  };
}
