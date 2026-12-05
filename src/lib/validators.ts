import { z } from "zod";

const BLOCKED_PROTOCOLS = new Set(["javascript:", "data:", "file:", "blob:"]);

function normalizeHostname(hostname: string): string {
  const h = hostname.toLowerCase().replace(/^\[/, "").replace(/\]$/, "");
  return h;
}

function parseIpv4Octets(host: string): number[] | null {
  const parts = host.split(".");
  if (parts.length !== 4) return null;
  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    octets.push(n);
  }
  return octets;
}

function isPrivateOrLocalIpv4(host: string): boolean {
  const octets = parseIpv4Octets(host);
  if (!octets) return false;
  const [a, b] = octets;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 169 && b === 254) return true;
  if (a >= 224 && a <= 239) return true;
  return false;
}

function isPrivateOrLocalIpv6(host: string): boolean {
  const h = normalizeHostname(host);
  if (h === "::1" || h === "0:0:0:0:0:0:0:1") return true;
  if (h.startsWith("fe80:")) return true;
  if (h.startsWith("fc") || h.startsWith("fd")) return true;
  if (h.startsWith("::ffff:")) {
    const mapped = h.slice("::ffff:".length);
    return isPrivateOrLocalIpv4(mapped);
  }
  return false;
}

function isBlockedHostname(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local")) return true;
  if (isPrivateOrLocalIpv4(host)) return true;
  if (host.includes(":") && isPrivateOrLocalIpv6(host)) return true;
  return false;
}

/** Reject dangerous, local, or malformed URLs before any network use. */
export function validateMediaUrl(raw: string): {
  valid: boolean;
  normalized?: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: "Enter a URL to process." };
  }
  if (trimmed.length > 2048) {
    return { valid: false, error: "URL is too long." };
  }
  if (/\s/.test(trimmed)) {
    return { valid: false, error: "URL cannot contain spaces." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "This does not look like a valid URL." };
  }

  const protocol = parsed.protocol.toLowerCase();
  if (BLOCKED_PROTOCOLS.has(protocol)) {
    return { valid: false, error: "This URL protocol is not allowed." };
  }
  if (protocol !== "http:" && protocol !== "https:") {
    return { valid: false, error: "Only http and https URLs are supported." };
  }
  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "URLs with embedded credentials are not allowed.",
    };
  }
  if (isBlockedHostname(parsed.hostname)) {
    return {
      valid: false,
      error: "Local and private network addresses are not allowed.",
    };
  }

  return { valid: true, normalized: parsed.href };
}

export const urlInputSchema = z
  .string()
  .trim()
  .min(1, "Enter a URL to process.")
  .max(2048, "URL is too long.")
  .superRefine((value, ctx) => {
    const result = validateMediaUrl(value);
    if (!result.valid) {
      ctx.addIssue({
        code: "custom",
        message: result.error ?? "Invalid URL",
      });
    }
  });