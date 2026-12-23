import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp, MessagesSquare, Plus, Square } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { CopyButton } from "@/components/copy-button";
import { ErrorAlert } from "@/components/error-alert";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiStream } from "@/hooks/use-ai-stream";
import { useSessionState } from "@/hooks/use-session-state";
import { LIMITS, type ChatMessage } from "@/lib/ai-schemas";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Workplace Chatbot | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Ask an AI assistant about meetings, feedback, teamwork, careers and other workplace questions.",
      },
      { property: "og:title", content: "AI Workplace Chatbot" },
      {
        property: "og:description",
        content: "Ask an AI assistant about meetings, feedback, teamwork, careers and other workplace questions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I give constructive feedback to a colleague who misses deadlines?",
  "Help me prepare an agenda for a 30-minute project kickoff meeting",
  "I have too many priorities this week. How should I decide what to do first?",
  "How can I ask for a raise in my next one-to-one?",
];

function ChatPage() {
  const [messages, setMessages] = useSessionState<ChatMessage[]>("chat-messages", []);
  const [input, setInput] = useState("");
  const ai = useAiStream("/api/ai/chat");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const last = messages[messages.length - 1];
  const waiting = ai.status === "connecting";
  const atLimit = messages.length >= LIMITS.chatMessages - 1;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, waiting, ai.error]);

  const ask = async (history: ChatMessage[]) => {
    setMessages(history);
    const result = await ai.run({ messages: history }, (text) =>
      setMessages([...history, { role: "assistant", content: text }]),
    );
    if (result.text) setMessages([...history, { role: "assistant", content: result.text }]);
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || ai.busy || atLimit) return;
    setInput("");
    void ask([...messages, { role: "user", content }]);
    inputRef.current?.focus();
  };

  const retry = () => {
    // Ask again from the last question, dropping any partial answer.
    const history = last?.role === "assistant" ? messages.slice(0, -1) : messages;
    if (history.length) void ask(history);
  };

  const newChat = () => {
    ai.stop();
    ai.clearError();
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b bg-card px-4 py-3 sm:px-6">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <MessagesSquare className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold text-foreground">AI Workplace Chatbot</h1>
          <p className="truncate text-xs text-muted-foreground">Practical answers to everyday work questions</p>
        </div>
        <Button variant="outline" size="sm" onClick={newChat} disabled={messages.length === 0 && !input}>
          <Plus /> New chat
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite" aria-busy={ai.busy}>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center py-6 text-center sm:py-12">
              <BrandMark className="size-12 rounded-xl [&_svg]:size-7" />
              <h2 className="mt-5 text-xl font-semibold text-foreground">How can I help you at work today?</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Ask about communication, meetings, feedback, priorities, teamwork or your career. I remember the
                conversation, so you can ask follow-up questions.
              </p>
              <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-xl border bg-card p-3.5 text-left text-sm text-foreground shadow-card transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) =>
            message.role === "user" ? (
              <div key={index} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-primary-foreground">
                  {message.content}
                </div>
              </div>
            ) : (
              <div key={index} className="flex gap-3">
                <BrandMark className="mt-0.5 size-7 rounded-md [&_svg]:size-4" />
                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl rounded-tl-md border bg-card px-4 py-3 shadow-card">
                    <Markdown>{message.content}</Markdown>
                  </div>
                  {!(ai.busy && index === messages.length - 1) && (
                    <CopyButton
                      getText={() => message.content}
                      label="Copy answer"
                      variant="ghost"
                      className="mt-1 h-7 text-xs text-muted-foreground"
                    />
                  )}
                </div>
              </div>
            ),
          )}

          {waiting && (
            <div className="flex gap-3" role="status" aria-label="The assistant is thinking">
              <BrandMark className="mt-0.5 size-7 rounded-md [&_svg]:size-4" />
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border bg-card px-4 py-4 text-muted-foreground shadow-card">
                <span className="typing-dot" />
                <span className="typing-dot [animation-delay:150ms]" />
                <span className="typing-dot [animation-delay:300ms]" />
              </div>
            </div>
          )}

          {ai.error && <ErrorAlert message={ai.error} onRetry={messages.length ? retry : undefined} />}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t bg-background px-4 pt-3 pb-3 sm:px-6">
        <form
          className="mx-auto w-full max-w-3xl"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          {atLimit && !ai.busy && (
            <p className="mb-2 text-sm text-muted-foreground">
              This conversation has reached its length limit. Start a new chat to continue.
            </p>
          )}
          <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-card focus-within:border-ring">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask a workplace question…"
              aria-label="Your message"
              rows={1}
              maxLength={LIMITS.chatMessage}
              disabled={atLimit}
              className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 shadow-none [field-sizing:content] focus-visible:ring-0"
            />
            {ai.busy ? (
              <Button type="button" size="icon" variant="outline" onClick={ai.stop} aria-label="Stop generating">
                <Square />
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim() || atLimit} aria-label="Send message">
                <ArrowUp />
              </Button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
            AI-generated answers may be inaccurate. Verify important information, don't share confidential data, and
            consult HR or a qualified professional for legal, medical or HR matters.
          </p>
        </form>
      </div>
    </div>
  );
}
