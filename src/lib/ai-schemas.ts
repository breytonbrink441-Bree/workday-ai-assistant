import { z } from "zod";

export const TONES = ["formal", "friendly", "persuasive"] as const;
export type Tone = (typeof TONES)[number];

export const EMAIL_LENGTHS = ["short", "medium", "detailed"] as const;
export type EmailLength = (typeof EMAIL_LENGTHS)[number];

export const RESEARCH_MODES = ["topic", "article", "url"] as const;
export type ResearchMode = (typeof RESEARCH_MODES)[number];

export const LIMITS = {
  emailInstructions: 4000,
  name: 120,
  topic: 500,
  article: 40000,
  url: 2000,
  focus: 500,
  chatMessage: 8000,
  chatMessages: 40,
} as const;

export const emailRequestSchema = z.object({
  instructions: z.string().trim().min(5, "Describe the email in a few words.").max(LIMITS.emailInstructions),
  tone: z.enum(TONES),
  length: z.enum(EMAIL_LENGTHS).default("medium"),
  recipient: z.string().trim().max(LIMITS.name).optional(),
  sender: z.string().trim().max(LIMITS.name).optional(),
});
export type EmailRequest = z.infer<typeof emailRequestSchema>;

export const researchRequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("topic"),
    content: z.string().trim().min(3, "Enter a topic to research.").max(LIMITS.topic),
    focus: z.string().trim().max(LIMITS.focus).optional(),
  }),
  z.object({
    mode: z.literal("article"),
    content: z
      .string()
      .trim()
      .min(80, "Paste at least a few sentences of the article.")
      .max(LIMITS.article, "That article is too long. Paste a shorter section."),
    focus: z.string().trim().max(LIMITS.focus).optional(),
  }),
  z.object({
    mode: z.literal("url"),
    content: z.string().trim().min(4, "Enter a website address.").max(LIMITS.url),
    focus: z.string().trim().max(LIMITS.focus).optional(),
  }),
]);
export type ResearchRequest = z.infer<typeof researchRequestSchema>;

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(LIMITS.chatMessage),
      }),
    )
    .min(1)
    .max(LIMITS.chatMessages, "This conversation is very long. Start a new chat to continue."),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatMessage = ChatRequest["messages"][number];

/** One line of the newline-delimited JSON stream the AI routes send. */
export type AiStreamLine =
  | { type: "delta"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };
