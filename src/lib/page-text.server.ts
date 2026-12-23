import { checkPublicUrl } from "./url-safety";

const MAX_BYTES = 1_500_000;
const MAX_CHARS = 40_000;

export class PageReadError extends Error {}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#")) {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " ";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

export function htmlToText(html: string): { title: string; text: string } {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = decodeEntities((titleMatch?.[1] ?? "").replace(/\s+/g, " ").trim());
  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|nav|footer|form|header|aside)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|blockquote)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decodeEntities(body)
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { title, text };
}

async function readLimited(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let out = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    out += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  return out;
}

/** Fetches a public web page and returns its readable text. */
export async function fetchPageText(input: string): Promise<{ url: string; title: string; text: string }> {
  let check = checkPublicUrl(input);
  if (!check.ok) throw new PageReadError(check.reason);

  let res: Response | undefined;
  // Follow redirects by hand so every hop is checked against the same rule.
  for (let hop = 0; hop < 5; hop++) {
    try {
      res = await fetch(check.url, {
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; WorkplaceAssistant/1.0; research summary)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5",
        },
      });
    } catch {
      throw new PageReadError("That website couldn't be reached. Check the address, or paste the article text instead.");
    }
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      const next = checkPublicUrl(new URL(location, check.url).toString());
      if (!next.ok) throw new PageReadError(next.reason);
      check = next;
      res = undefined;
      continue;
    }
    break;
  }
  if (!res) throw new PageReadError("That address redirects too many times to be read.");
  if (!res.ok) {
    throw new PageReadError(
      `That website refused the request (status ${res.status}). Paste the article text instead.`,
    );
  }
  const type = res.headers.get("content-type") ?? "";
  if (type && !/text\/|xml|json/i.test(type)) {
    throw new PageReadError("That address isn't a readable web page. Paste the article text instead.");
  }
  const raw = await readLimited(res);
  const { title, text } = /html|xml/i.test(type) || /<html|<body/i.test(raw) ? htmlToText(raw) : { title: "", text: raw.trim() };
  if (text.length < 200) {
    throw new PageReadError(
      "Not enough readable text was found on that page. It may need sign-in or load its content in the browser. Paste the article text instead.",
    );
  }
  return { url: check.url.toString(), title, text: text.slice(0, MAX_CHARS) };
}
