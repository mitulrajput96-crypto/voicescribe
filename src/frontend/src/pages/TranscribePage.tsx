import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { SUPPORTED_LANGUAGES } from "@/types";
import type { LanguageCode } from "@/types";
import { downloadTextFile } from "@/utils/download";
import {
  AlertCircle,
  CheckCheck,
  Copy,
  Download,
  Mic,
  MicOff,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function TranscribePage() {
  const {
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
  } = useSpeechRecognition();

  const [copied, setCopied] = useState(false);

  const allFinalText = entries.map((e) => e.finalText).join(" ");
  const totalWords = wordCount(allFinalText);
  const hasContent =
    allFinalText.trim().length > 0 || interimText.trim().length > 0;

  // Escape key stops recording
  useEffect(() => {
    if (!isListening) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stop();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isListening, stop]);

  const handleToggle = () => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  };

  const handleCopy = useCallback(async () => {
    if (!allFinalText) return;
    await navigator.clipboard.writeText(allFinalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [allFinalText]);

  const handleDownload = useCallback(() => {
    if (!allFinalText) return;
    const date = new Date().toISOString().slice(0, 10);
    downloadTextFile(allFinalText, `voicescribe-${date}.txt`);
  }, [allFinalText]);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as LanguageCode);
  };

  return (
    <section
      aria-label="Speech to text transcription"
      className="flex flex-col gap-6"
    >
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-semibold font-display text-foreground">
          Speech to Text Converter
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5 font-body">
          Speak into your microphone to transcribe in real time
        </p>
      </div>

      {/* Browser support warning */}
      {!isSupported && (
        <div
          data-ocid="browser-support.error_state"
          className="flex items-start gap-3 p-4 rounded border border-destructive/40 bg-destructive/5"
          role="alert"
        >
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Browser not supported
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Speech recognition requires Chrome, Edge, or Safari. Please switch
              browsers to use VoiceScribe.
            </p>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div
          data-ocid="recognition.error_state"
          className="flex items-start gap-3 p-4 rounded border border-destructive/40 bg-destructive/5"
          role="alert"
        >
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      {/* Transcript Area */}
      <div
        data-ocid="transcript.panel"
        className="min-h-[180px] rounded border border-border bg-card p-5 font-mono text-base leading-relaxed"
        aria-label="Transcript output"
        aria-live="polite"
        aria-atomic="false"
      >
        {!hasContent && !isListening ? (
          <div
            data-ocid="transcript.empty_state"
            className="h-full flex flex-col items-center justify-center py-8 gap-2 text-center"
          >
            <Mic className="w-8 h-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Press <strong className="text-foreground">Start Recording</strong>{" "}
              to begin transcribing
            </p>
          </div>
        ) : (
          <>
            {/* Final text entries */}
            {entries.map((entry, i) => (
              <span
                key={entry.id}
                data-ocid={`transcript.item.${i + 1}`}
                className="text-final"
              >
                {entry.finalText}{" "}
              </span>
            ))}
            {/* Interim live text */}
            {interimText && (
              <span className="text-interim" aria-label="In progress">
                {interimText}
              </span>
            )}
            {/* Listening indicator */}
            {isListening && !interimText && (
              <span className="text-interim animate-pulse" aria-hidden="true">
                ▋
              </span>
            )}
          </>
        )}
      </div>

      {/* Stats row */}
      {hasContent && (
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="font-mono text-xs">
            {totalWords} {totalWords === 1 ? "word" : "words"}
          </Badge>
          {isListening && (
            <Badge
              data-ocid="recording.loading_state"
              className="bg-destructive/10 text-destructive border-destructive/30 font-mono text-xs gap-1.5"
              variant="outline"
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse"
                aria-hidden="true"
              />
              Recording
            </Badge>
          )}
        </div>
      )}

      {/* Action Buttons — always visible, disabled when no content */}
      <div className="flex items-center justify-end gap-2 flex-wrap">
        <Button
          data-ocid="transcript.copy_button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          disabled={!hasContent || !allFinalText}
          className="gap-2 transition-colors duration-200"
        >
          {copied ? (
            <>
              <CheckCheck className="w-4 h-4 text-primary" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Text
            </>
          )}
        </Button>
        <Button
          data-ocid="transcript.download_button"
          variant="outline"
          size="sm"
          onClick={handleDownload}
          disabled={!hasContent || !allFinalText}
          className="gap-2 transition-colors duration-200"
        >
          <Download className="w-4 h-4" />
          Download
        </Button>
        <Button
          data-ocid="transcript.delete_button"
          variant="outline"
          size="sm"
          onClick={clear}
          disabled={!hasContent}
          className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </Button>
      </div>

      {/* Record Button — central focal point */}
      <div className="flex flex-col items-center gap-4 pt-4 pb-2">
        <button
          type="button"
          data-ocid="record.primary_button"
          onClick={handleToggle}
          disabled={!isSupported}
          aria-label={isListening ? "Stop recording" : "Start recording"}
          aria-pressed={isListening}
          className={[
            "w-24 h-24 rounded-full flex flex-col items-center justify-center gap-1.5",
            "font-display font-semibold text-xs leading-tight",
            "transition-smooth focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-4",
            "shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed",
            isListening
              ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          ].join(" ")}
        >
          {isListening ? (
            <>
              <MicOff className="w-7 h-7" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Mic className="w-7 h-7" />
              <span>Start</span>
            </>
          )}
        </button>

        <p className="text-xs text-muted-foreground text-center">
          {isListening
            ? "Listening… press Escape or click to stop"
            : "Click to begin transcription"}
        </p>

        {/* Language selector — below record button in centered stack */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="language-select"
            className="text-sm font-medium text-muted-foreground whitespace-nowrap"
          >
            Language
          </label>
          <select
            id="language-select"
            data-ocid="language.select"
            value={language}
            onChange={handleLanguageChange}
            disabled={isListening}
            className="text-sm border border-input rounded bg-card text-foreground px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
