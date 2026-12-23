import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, PencilLine, ShieldCheck, Sparkles, Zap } from "lucide-react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { NAV_ITEMS } from "@/lib/nav";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "One dashboard for AI-written emails, research briefings and workplace answers.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "One dashboard for AI-written emails, research briefings and workplace answers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const TOOL_POINTS: Record<string, string[]> = {
  "/email": ["Formal, Friendly or Persuasive tone", "Edit the draft before you copy it", "Open it straight in your email app"],
  "/research": ["Topics, pasted articles or web pages", "Summary, key insights and actions", "Editable, copyable briefing"],
  "/chat": ["Remembers the whole conversation", "Scripts, templates and checklists", "Practical, situation-specific advice"],
};

const PRINCIPLES = [
  { icon: Zap, title: "Live AI, every time", text: "Each response is generated on request from your input. Nothing is pre-written." },
  { icon: PencilLine, title: "You stay in control", text: "Every output can be edited and copied, so the final wording is always yours." },
  { icon: ShieldCheck, title: "Private by design", text: "No accounts and no saved history. Your work clears when you close the tab." },
];

function Dashboard() {
  const tools = NAV_ITEMS.filter((item) => item.url !== "/");
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      <section className="bg-gradient-primary relative overflow-hidden rounded-2xl px-6 py-8 text-primary-foreground shadow-elevated sm:px-10 sm:py-10">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
            <Sparkles className="size-3.5" aria-hidden="true" /> AI Workplace Productivity Assistant
          </p>
          <h1 className="mt-4 text-2xl font-bold sm:text-4xl">Do your best work in less time.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
            Draft emails, brief yourself on any subject and get answers to workplace questions, all from one place.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/email"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary-foreground px-4 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
            >
              Write an email <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/chat"
              className="inline-flex h-10 items-center rounded-lg border border-primary-foreground/40 px-4 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              Ask the assistant
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-72 rounded-full bg-primary-foreground/10" />
        <div aria-hidden="true" className="pointer-events-none absolute right-24 -bottom-24 size-56 rounded-full bg-primary-foreground/10" />
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-lg font-semibold text-foreground">
          Your AI tools
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.url}
              to={tool.url}
              className="group flex flex-col rounded-xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <tool.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground">{tool.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-foreground">
                {(TOOL_POINTS[tool.url] ?? []).map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <span className="mt-5 inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary">
                Open tool
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="principles-heading" className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
        <h2 id="principles-heading" className="text-lg font-semibold text-foreground">
          How it works
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {PRINCIPLES.map((item) => (
            <div key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <AiDisclaimer className="rounded-xl border bg-surface p-4" />
    </div>
  );
}
