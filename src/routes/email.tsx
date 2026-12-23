import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Mail, RotateCcw, Send, Sparkles, Square, Trash2 } from "lucide-react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { CopyButton } from "@/components/copy-button";
import { ErrorAlert } from "@/components/error-alert";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAiStream } from "@/hooks/use-ai-stream";
import { useSessionState } from "@/hooks/use-session-state";
import { EMAIL_LENGTHS, LIMITS, type EmailLength, type Tone } from "@/lib/ai-schemas";
import { formatEmail, parseEmail } from "@/lib/email-format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Generate professional emails in a Formal, Friendly or Persuasive tone, then edit and copy them.",
      },
      { property: "og:title", content: "Smart Email Generator" },
      {
        property: "og:description",
        content: "Generate professional emails in a Formal, Friendly or Persuasive tone, then edit and copy them.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

const TONE_OPTIONS: { value: Tone; label: string; hint: string }[] = [
  { value: "formal", label: "Formal", hint: "Polished and precise" },
  { value: "friendly", label: "Friendly", hint: "Warm and approachable" },
  { value: "persuasive", label: "Persuasive", hint: "Confident, with a clear ask" },
];

const LENGTH_LABELS: Record<EmailLength, string> = {
  short: "Short (a few lines)",
  medium: "Medium (a few paragraphs)",
  detailed: "Detailed (fuller explanation)",
};

const EXAMPLES = [
  "Ask my manager for a day off next Friday for a family event and offer to hand over my tasks",
  "Follow up with a client who hasn't replied to our proposal sent last week",
  "Announce to the team that the weekly meeting moves to Tuesdays at 10am from next month",
];

type Form = { instructions: string; tone: Tone; length: EmailLength; recipient: string; sender: string };
type Draft = { subject: string; body: string };

const EMPTY_FORM: Form = { instructions: "", tone: "formal", length: "medium", recipient: "", sender: "" };

function EmailPage() {
  const [form, setForm] = useSessionState<Form>("email-form", EMPTY_FORM);
  const [draft, setDraft] = useSessionState<Draft | null>("email-draft", null);
  const [validation, setValidation] = useState<string | null>(null);
  const ai = useAiStream("/api/ai/email");

  const update = <K extends keyof Form>(key: K, value: Form[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const generate = async () => {
    const instructions = form.instructions.trim();
    if (instructions.length < 5) {
      setValidation("Describe what the email should say, in at least a few words.");
      return;
    }
    setValidation(null);
    setDraft(null);
    const payload = {
      instructions,
      tone: form.tone,
      length: form.length,
      ...(form.recipient.trim() ? { recipient: form.recipient.trim() } : {}),
      ...(form.sender.trim() ? { sender: form.sender.trim() } : {}),
    };
    const result = await ai.run(payload, (text) => setDraft(parseEmail(text)));
    if (result.text) setDraft(parseEmail(result.text));
  };

  const wordCount = draft?.body.trim() ? draft.body.trim().split(/\s+/).length : 0;
  const mailto = draft
    ? `mailto:?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`
    : "#";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        icon={Mail}
        title="Smart Email Generator"
        description="Describe what you need to say. The assistant writes a complete email you can edit, copy and send."
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="space-y-5 rounded-xl border bg-card p-5 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            void generate();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="instructions">What should the email say?</Label>
            <Textarea
              id="instructions"
              value={form.instructions}
              onChange={(event) => update("instructions", event.target.value)}
              placeholder="e.g. Thank Jordan for yesterday's presentation and ask for the slides by Wednesday"
              rows={6}
              maxLength={LIMITS.emailInstructions}
              aria-invalid={validation ? true : undefined}
              aria-describedby={validation ? "instructions-error" : undefined}
              className="resize-y bg-background"
            />
            {validation && (
              <p id="instructions-error" className="text-sm text-destructive">
                {validation}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    update("instructions", example);
                    setValidation(null);
                  }}
                  className="rounded-full border bg-surface px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {example.split(" ").slice(0, 6).join(" ")}…
                </button>
              ))}
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">Tone</legend>
            <div role="radiogroup" aria-label="Tone" className="grid gap-2 sm:grid-cols-3">
              {TONE_OPTIONS.map((option) => {
                const selected = form.tone === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => update("tone", option.value)}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                      selected
                        ? "border-primary bg-accent text-accent-foreground"
                        : "bg-background hover:border-primary/40",
                    )}
                  >
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className={cn("block text-xs", selected ? "text-accent-foreground/80" : "text-muted-foreground")}>
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="recipient">
                Recipient <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="recipient"
                value={form.recipient}
                onChange={(event) => update("recipient", event.target.value)}
                placeholder="e.g. Jordan Lee"
                maxLength={LIMITS.name}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender">
                Your name <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="sender"
                value={form.sender}
                onChange={(event) => update("sender", event.target.value)}
                placeholder="e.g. Alex Morgan"
                maxLength={LIMITS.name}
                className="bg-background"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="length">Length</Label>
            <Select value={form.length} onValueChange={(value) => update("length", value as EmailLength)}>
              <SelectTrigger id="length" className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_LENGTHS.map((length) => (
                  <SelectItem key={length} value={length}>
                    {LENGTH_LABELS[length]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap gap-2">
            {ai.busy ? (
              <Button type="button" variant="outline" onClick={ai.stop} className="flex-1">
                <Square /> Stop
              </Button>
            ) : (
              <Button type="submit" className="flex-1">
                <Sparkles /> {draft ? "Generate again" : "Generate email"}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              disabled={ai.busy}
              onClick={() => {
                setForm(EMPTY_FORM);
                setDraft(null);
                setValidation(null);
                ai.clearError();
              }}
            >
              <Trash2 /> Clear
            </Button>
          </div>
        </form>

        <section aria-label="Generated email" aria-busy={ai.busy} className="rounded-xl border bg-card shadow-card">
          <div className="flex min-h-14 flex-wrap items-center gap-2 border-b px-5 py-3">
            <h2 className="flex-1 text-sm font-semibold text-foreground">Your email</h2>
            {ai.busy && (
              <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Writing your email…
              </span>
            )}
            {draft && !ai.busy && (
              <>
                <CopyButton getText={() => formatEmail(draft.subject, draft.body)} label="Copy email" />
                <Button variant="outline" size="sm" asChild>
                  <a href={mailto}>
                    <Send /> Open in email app
                  </a>
                </Button>
              </>
            )}
          </div>

          <div className="space-y-4 p-5">
            {ai.error && <ErrorAlert message={ai.error} onRetry={() => void generate()} />}

            {ai.status === "connecting" && !draft && (
              <div className="space-y-3" aria-hidden="true">
                <Skeleton className="h-9 w-2/3" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            )}

            {draft && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={draft.subject}
                    readOnly={ai.busy}
                    onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
                    className="bg-background font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="body">Message</Label>
                  <Textarea
                    id="body"
                    value={draft.body}
                    readOnly={ai.busy}
                    onChange={(event) => setDraft({ ...draft, body: event.target.value })}
                    rows={Math.min(22, Math.max(10, draft.body.split("\n").length + 3))}
                    className="resize-y bg-background leading-relaxed"
                  />
                  {!ai.busy && (
                    <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>Edit the subject or message directly before copying.</span>
                      <span>
                        {wordCount} {wordCount === 1 ? "word" : "words"}
                      </span>
                    </p>
                  )}
                </div>
                {!ai.busy && (
                  <Button variant="ghost" size="sm" onClick={() => void generate()}>
                    <RotateCcw /> Try a different version
                  </Button>
                )}
              </>
            )}

            {!draft && !ai.busy && !ai.error && (
              <div className="flex flex-col items-center px-4 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-medium text-foreground">Your email will appear here</p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Add your instructions, pick a tone and select Generate email.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <AiDisclaimer />
    </div>
  );
}
