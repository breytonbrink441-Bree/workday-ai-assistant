/** Splits the generated email text ("Subject: ..." line, blank line, body) into its parts. */
export function parseEmail(text: string): { subject: string; body: string } {
  const normalized = text.replace(/\r\n/g, "\n").replace(/^\s+/, "");
  const match = /^subject:[ \t]*(.*)(?:\n|$)/i.exec(normalized);
  if (!match) return { subject: "", body: normalized };
  const subject = (match[1] ?? "").trim();
  const body = normalized.slice(match[0].length).replace(/^\n+/, "");
  return { subject, body };
}

export function formatEmail(subject: string, body: string): string {
  return subject.trim() ? `Subject: ${subject.trim()}\n\n${body}` : body;
}
