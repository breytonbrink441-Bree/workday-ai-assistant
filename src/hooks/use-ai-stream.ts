import { useCallback, useEffect, useRef, useState } from "react";

import type { AiStreamLine } from "@/lib/ai-schemas";

export type AiStatus = "idle" | "connecting" | "streaming";
export type AiResult = { outcome: "done" | "stopped" | "error"; text: string };

const NETWORK_ERROR = "Couldn't reach the AI service. Check your connection and try again.";

/** Sends a request to one of the AI routes and reports the answer as it is written. */
export function useAiStream(endpoint: string) {
  const [status, setStatus] = useState<AiStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const stop = useCallback(() => controllerRef.current?.abort(), []);
  const clearError = useCallback(() => setError(null), []);

  const run = useCallback(
    async (body: unknown, onText: (fullText: string) => void): Promise<AiResult> => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setError(null);
      setStatus("connecting");
      let text = "";
      const finish = (outcome: AiResult["outcome"], message?: string): AiResult => {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
          setStatus("idle");
          if (message) setError(message);
        }
        return { outcome, text };
      };

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          let message = "The AI service couldn't complete this request. Please try again.";
          try {
            const data: unknown = await res.json();
            if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
              message = data.error;
            }
          } catch {
            // Keep the generic message.
          }
          return finish("error", message);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finished = false;
        let streamError: string | undefined;
        const handleLine = (raw: string) => {
          if (!raw.trim()) return;
          let line: AiStreamLine;
          try {
            line = JSON.parse(raw) as AiStreamLine;
          } catch {
            return;
          }
          if (line.type === "delta") {
            text += line.text;
            setStatus("streaming");
            onText(text);
          } else if (line.type === "error") {
            streamError = line.message;
          } else {
            finished = true;
          }
        };
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let index: number;
          while ((index = buffer.indexOf("\n")) >= 0) {
            handleLine(buffer.slice(0, index));
            buffer = buffer.slice(index + 1);
          }
        }
        handleLine(buffer);
        if (streamError) return finish("error", streamError);
        if (!finished) return finish("error", "The response ended unexpectedly. Please try again.");
        return finish("done");
      } catch {
        if (controller.signal.aborted) return finish("stopped");
        return finish("error", NETWORK_ERROR);
      }
    },
    [endpoint],
  );

  return { status, busy: status !== "idle", error, run, stop, clearError };
}
