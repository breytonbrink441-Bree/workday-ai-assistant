import { describe, expect, it } from "vitest";
import { checkPublicUrl } from "@/lib/url-safety";
import { parseEmail } from "@/lib/email-format";
import { emailRequestSchema } from "@/lib/ai-schemas";

describe("which web addresses the Research Assistant may read", () => {
  it("accepts public websites, with or without https://", () => {
    const a = checkPublicUrl("example.com/article");
    expect(a.ok && a.url.href).toBe("https://example.com/article");
    expect(checkPublicUrl("http://news.example.org").ok).toBe(true);
  });
  it.each(["http://localhost:3000", "http://127.0.0.1", "http://192.168.1.10/admin", "http://10.0.0.5", "http://169.254.169.254/latest", "http://[::1]/", "ftp://example.com", "http://intranet", "https://user:pw@example.com"])(
    "refuses %s",
    (url) => {
      expect(checkPublicUrl(url).ok).toBe(false);
    },
  );
});

describe("generated email", () => {
  it("splits the subject line from the body", () => {
    expect(parseEmail("Subject: Project update\n\nHi Sam,\n\nThanks.")).toEqual({
      subject: "Project update",
      body: "Hi Sam,\n\nThanks.",
    });
  });
  it("keeps everything as body when there is no subject line", () => {
    expect(parseEmail("Hi Sam,")).toEqual({ subject: "", body: "Hi Sam," });
  });
  it("supports exactly the Formal, Friendly and Persuasive tones", () => {
    for (const tone of ["formal", "friendly", "persuasive"]) {
      expect(emailRequestSchema.safeParse({ instructions: "Ask for a meeting", tone }).success).toBe(true);
    }
    expect(emailRequestSchema.safeParse({ instructions: "Ask for a meeting", tone: "angry" }).success).toBe(false);
  });
});
