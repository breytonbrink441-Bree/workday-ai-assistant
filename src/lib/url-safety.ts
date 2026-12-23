/**
 * Decides which web addresses the Research Assistant may read.
 * Only public http(s) pages are allowed; local and private network addresses are refused.
 */
export type UrlCheck = { ok: true; url: URL } | { ok: false; reason: string };

const PRIVATE_V4 = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

export function checkPublicUrl(input: string): UrlCheck {
  const raw = input.trim();
  if (!raw) return { ok: false, reason: "Enter a website address." };
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return { ok: false, reason: "That doesn't look like a valid website address." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, reason: "Only http and https addresses can be read." };
  }
  if (url.username || url.password) {
    return { ok: false, reason: "Addresses that contain a username or password can't be read." };
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const isIpV4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const isIpV6 = host.includes(":");
  const isPrivate =
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    isIpV6 ||
    (isIpV4 && PRIVATE_V4.some((re) => re.test(host))) ||
    (!isIpV4 && !host.includes("."));
  if (isPrivate) {
    return { ok: false, reason: "Only public websites can be read." };
  }
  return { ok: true, url };
}
