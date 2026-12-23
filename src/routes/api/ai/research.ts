import { createFileRoute } from "@tanstack/react-router";
import { handleResearch } from "@/lib/ai-handlers.server";

export const Route = createFileRoute("/api/ai/research")({
  server: {
    handlers: {
      POST: async ({ request }) => handleResearch(request),
    },
  },
});
