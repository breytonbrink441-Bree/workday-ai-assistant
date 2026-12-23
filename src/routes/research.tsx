import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, FileText, Globe, Lightbulb, Loader2, PencilLine, Search, Sparkles, Square, Trash2 } from "lucide-react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { CopyButton } from "@/components/copy-button";
import { ErrorAlert } from "@/components/error-alert";
import { Markdown } from "@/components/markdown";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAiStream } from "@/hooks/use-ai-stream";
import { useSessionState } from "@/hooks/use-session-state";
import { LIMITS, type ResearchMode } from "@/lib/ai-schemas";
import { checkPublicUrl } from "@/lib/url-safety";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Turn a topic, a pasted article or a web page into a summary, key insights and practical recommendations.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content: "Turn a topic, a pasted article or a web page into a summary, key insights and practical recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

type Form = { mode: ResearchMode; topic: string; article: string; url: string; focus: string };
const EMPTY_FORM: Form = { mode: "topic", topic: "", article: "", url: "", focus: "" };

const TOPIC_EXAMPLES = ["Four-day work week", "Running effective hybrid meetings", "Onboarding new remote employees"];

function ResearchPage() {
  const [form, setForm] = useSessionState<Form>("research-form", EMPTY_FORM);
  const [briefing, setBriefing] = useSessionState<string>("research-briefing", "");
  const [editing, setEditing] = useState(false);
  const [validation, setValidation] = useState<string | null>(null);
  const ai = useAiStream("/api/ai/research");

  const update = <K extends keyof Form>(key: K, value: Form[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = (): { content: string } | { message: string } => {
    if (form.mode === "topic") {
      const content = form.topic.trim();
      return content.length >= 3 ? { content } : { message: "Enter a topic to research." };
    }
    if (form.mode === "article") {
      const content = form.article.trim();
      return content.length >= 80 ? { content } : { message: "Paste at least a few sentences of the article." };
    }
    const check = checkPublicUrl(form.url);
    return check.ok ? { content: check.url.toString() } : { message: check.reason };
  };

  const analyse = async () => {
    const result = validate();
    if ("message" in result) {
      setValidation(result.message);
      return;
    }
    setValidation(null);
    setEditing(false);
    setBriefing("");
    const focus = form.focus.trim();
    await ai.run({ mode: form.mode, content: result.content, ...(focus ? { focus } : {}) }, setBriefing);
  };

  const loadingLabel =
    ai.status === "connecting"
      ? form.mode === "url"
        ? "Reading the page…"
        : "Analysing…"
      : "Writing your briefing…";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        icon={Search}
        title="AI Research Assistant"
        description="Give it a topic, an article or a web address. You get a summary, key insights and practical recommendations."
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="space-y-5 rounded-xl border bg-card p-5 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            void analyse();
          }}
        >
          <Tabs
            value={form.mode}
            onValueChange={(value) => {
              update("mode", value as ResearchMode);
              setValidation(null);
            }}
          >
            <TabsList className="grid h-auto w-full grid-cols-3">
              <TabsTrigger value="topic" className="gap-1.5 py-2">
                <Lightbulb className="size-4" aria-hidden="true" /> Topic
              </TabsTrigger>
              <TabsTrigger value="article" className="gap-1.5 py-2">
                <FileText className="size-4" aria-hidden="true" /> Article
              </TabsTrigger>
              <TabsTrigger value="url" className="gap-1.5 py-2">
                <Globe className="size-4" aria-hidden="true" /> Website
              </TabsTrigger>
            </TabsList>

            <TabsContent value="topic" className="mt-4 space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                value={form.topic}
                onChange={(event) => update("topic", event.target.value)}
                placeholder="e.g. Reducing meeting overload in a growing team"
                maxLength={LIMITS.topic}
                className="bg-background"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TOPIC_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      update("topic", example);
                      setValidation(null);
                    }}
                    className="rounded-full border bg-surface px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {example}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Topic briefings draw on the AI's general knowledge, not a live web search, so check time-sensitive facts.
              </p>
            </TabsContent>

            <TabsContent value="article" className="mt-4 space-y-2">
              <Label htmlFor="article">Article text</Label>
              <Textarea
                id="article"
                value={form.article}
                onChange={(event) => update("article", event.target.value)}
                placeholder="Paste the article, report or notes you want analysed"
                rows={10}
                maxLength={LIMITS.article}
                className="resize-y bg-background"
              />
              <p className="text-right text-xs text-muted-foreground">
                {form.article.length.toLocaleString()} / {LIMITS.article.toLocaleString()} characters
              </p>
            </TabsContent>

            <TabsContent value="url" className="mt-4 space-y-2">
              <Label htmlFor="url">Website address</Label>
              <Input
                id="url"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                value={form.url}
                onChange={(event) => update("url", event.target.value)}
                placeholder="https://example.com/article"
                maxLength={LIMITS.url}
                className="bg-background"
              />
              <p className="text-xs text-muted-foreground">
                Works with public pages. Pages behind a sign-in or paywall can't be read; paste their text under Article
                instead.
              </p>
            </TabsContent>
          </Tabs>

          {validation && (
            <p role="alert" className="text-sm text-destructive">
              {validation}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="focus">
              Focus <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="focus"
              value={form.focus}
              onChange={(event) => update("focus", event.target.value)}
              placeholder="e.g. Impact on a 20-person sales team"
              maxLength={LIMITS.focus}
              className="bg-background"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {ai.busy ? (
              <Button type="button" variant="outline" onClick={ai.stop} className="flex-1">
                <Square /> Stop
              </Button>
            ) : (
              <Button type="submit" className="flex-1">
                <Sparkles /> {briefing ? "Generate again" : "Generate briefing"}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              disabled={ai.busy}
              onClick={() => {
                setForm({ ...EMPTY_FORM, mode: form.mode });
                setBriefing("");
                setValidation(null);
                setEditing(false);
                ai.clearError();
              }}
            >
              <Trash2 /> Clear
            </Button>
          </div>
        </form>

        <section aria-label="Research briefing" aria-busy={ai.busy} className="rounded-xl border bg-card shadow-card">
          <div className="flex min-h-14 flex-wrap items-center gap-2 border-b px-5 py-3">
            <h2 className="flex-1 text-sm font-semibold text-foreground">Briefing</h2>
            {ai.busy && (
              <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> {loadingLabel}
              </span>
            )}
            {briefing && !ai.busy && (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}>
                  {editing ? <Eye /> : <PencilLine />} {editing ? "Preview" : "Edit"}
                </Button>
                <CopyButton getText={() => briefing} label="Copy briefing" />
              </>
            )}
          </div>

          <div className="space-y-4 p-5">
            {ai.error && <ErrorAlert message={ai.error} onRetry={() => void analyse()} />}

            {ai.status === "connecting" && !briefing && (
              <div className="space-y-3" aria-hidden="true">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="mt-5 h-5 w-1/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            )}

            {briefing &&
              (editing && !ai.busy ? (
                <div className="space-y-2">
                  <Label htmlFor="briefing-editor">Edit briefing</Label>
                  <Textarea
                    id="briefing-editor"
                    value={briefing}
                    onChange={(event) => setBriefing(event.target.value)}
                    rows={22}
                    className="resize-y bg-background font-mono text-[13px] leading-relaxed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Lines starting with ## are headings; text between ** is bold. Select Preview to see the result.
                  </p>
                </div>
              ) : (
                <Markdown>{briefing}</Markdown>
              ))}

            {!briefing && !ai.busy && !ai.error && (
              <div className="flex flex-col items-center px-4 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Search className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-medium text-foreground">Your briefing will appear here</p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  You'll get a summary, key insights, practical recommendations and limitations.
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
