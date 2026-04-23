import { Outlet } from "@tanstack/react-router";
import { MicVocal } from "lucide-react";

export function Layout() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded bg-primary flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <MicVocal className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold font-display text-foreground leading-tight">
              VoiceScribe
            </h1>
            <p className="text-xs text-muted-foreground leading-tight">
              Real-time speech to text
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-background" id="main-content">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <Outlet />
        </div>
      </main>

      <footer className="bg-muted/40 border-t border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== "undefined" ? window.location.hostname : "",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-colors duration-200"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
