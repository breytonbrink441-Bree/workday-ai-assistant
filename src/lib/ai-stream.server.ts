import {
  GatewayError,
  PaymentRequiredError,
  PermissionDeniedError,
  RateLimitError,
  CancelledError,
  ConfigurationError,
  AuthenticationError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import type { AiStreamLine } from "./ai-schemas";
import type { Prompt } from "./ai-prompts.server";

const MODEL = "openai/gpt-6-astra";

function describeError(err: unknown): string {
  if (err instanceof GatewayError) {
    console.error("AI gateway error", { code: err.code, status: err.httpStatus, ids: err.ids });
    if (err.remote?.code === "content_filter") {
      return "The AI couldn't respond to this request because it was flagged by a content safety filter. Please rephrase and try again.";
    }
    if (err instanceof RateLimitError) {
      return "The AI service is busy right now. Please wait a moment and try again.";
    }
    if (err instanceof PaymentRequiredError) {
      return "The AI service has run out of credits for this workspace. Please ask the app owner to top up.";
    }
    if (err instanceof PermissionDeniedError) {
      return "The AI service declined this request for this workspace. Please ask the app owner to check the AI settings.";
    }
    if (err instanceof ConfigurationError || err instanceof AuthenticationError) {
      return "The AI service isn't set up correctly. Please ask the app owner to check the AI connection.";
    }
    if (err instanceof CancelledError) return "The request was cancelled.";
    return "The AI service couldn't complete this request. Please try again.";
  }
  console.error("AI request failed", err);
  return "Something went wrong while generating the response. Please try again.";
}

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

/**
 * Runs the prompt and streams the answer back as newline-delimited JSON
 * (one AiStreamLine per line), so failures can be reported after streaming starts.
 */
export function streamPrompt(prompt: Prompt, request: Request): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: AiStreamLine) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(line) + "\n"));
        } catch {
          // The reader has gone away.
        }
      };
      try {
        const stream = await streamResponse(
          {
            model: MODEL,
            instructions: prompt.instructions,
            input: prompt.input,
            reasoning: { effort: "low" },
          },
          { signal: request.signal },
        );
        let completed = false;
        let wrote = false;
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") {
            if (event.delta) {
              wrote = true;
              send({ type: "delta", text: event.delta });
            }
          } else if (event.type === "response.completed") {
            completed = true;
          } else if (event.type === "response.incomplete") {
            send({
              type: "error",
              message: wrote
                ? "The response was cut short before it finished. You can use what was written or try again."
                : "The AI couldn't produce a response to this request. Please rephrase and try again.",
            });
            return;
          }
        }
        if (completed && wrote) send({ type: "done" });
        else if (!request.signal.aborted) {
          send({ type: "error", message: "The AI returned an empty response. Please try again." });
        }
      } catch (err) {
        if (!request.signal.aborted) send({ type: "error", message: describeError(err) });
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      }
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

/** Parses the JSON body with a zod schema, returning a readable error on failure. */
export async function readBody<T>(
  request: Request,
  schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: { issues: { message: string }[] } } },
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: jsonError("The request couldn't be read. Please try again.") };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, response: jsonError(parsed.error.issues[0]?.message ?? "Please check your input.") };
  }
  return { ok: true, data: parsed.data };
}
