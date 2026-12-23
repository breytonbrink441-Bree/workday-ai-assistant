import { chatRequestSchema, emailRequestSchema, researchRequestSchema } from "./ai-schemas";
import { buildChatPrompt, buildEmailPrompt, buildResearchPrompt, type ResearchSource } from "./ai-prompts.server";
import { jsonError, readBody, streamPrompt } from "./ai-stream.server";
import { fetchPageText, PageReadError } from "./page-text.server";

export async function handleEmail(request: Request): Promise<Response> {
  const body = await readBody(request, emailRequestSchema);
  if (!body.ok) return body.response;
  return streamPrompt(buildEmailPrompt(body.data), request);
}

export async function handleResearch(request: Request): Promise<Response> {
  const body = await readBody(request, researchRequestSchema);
  if (!body.ok) return body.response;
  const { mode, content, focus } = body.data;
  let source: ResearchSource;
  if (mode === "topic") source = { kind: "topic", topic: content };
  else if (mode === "article") source = { kind: "article", text: content };
  else {
    try {
      const page = await fetchPageText(content);
      source = { kind: "url", ...page };
    } catch (err) {
      if (err instanceof PageReadError) return jsonError(err.message, 422);
      console.error("Page read failed", err);
      return jsonError("That page couldn't be read. Paste the article text instead.", 422);
    }
  }
  return streamPrompt(buildResearchPrompt(source, focus || undefined), request);
}

export async function handleChat(request: Request): Promise<Response> {
  const body = await readBody(request, chatRequestSchema);
  if (!body.ok) return body.response;
  const last = body.data.messages[body.data.messages.length - 1];
  if (last?.role !== "user") return jsonError("Send a message to continue the conversation.");
  return streamPrompt(buildChatPrompt(body.data), request);
}
