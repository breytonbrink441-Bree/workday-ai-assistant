import { createFileRoute } from "@tanstack/react-router";
import { handleEmail } from "@/lib/ai-handlers.server";

export const Route = createFileRoute("/api/ai/email")({
  server: {
    handlers: {
      POST: async ({ request }) => handleEmail(request),
    },
  },
});
