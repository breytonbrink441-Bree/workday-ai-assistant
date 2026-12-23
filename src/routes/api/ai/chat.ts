import { createFileRoute } from "@tanstack/react-router";
import { handleChat } from "@/lib/ai-handlers.server";

export const Route = createFileRoute("/api/ai/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => handleChat(request),
    },
  },
});
