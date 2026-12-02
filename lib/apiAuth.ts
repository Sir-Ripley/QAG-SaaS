import { createHash, timingSafeEqual } from "crypto";

const WINDOW_MS = 60_000;
const LIMIT = 60;
const buckets = new Map<string, { count: number; resetAt: number }>();

function configuredKeyHashes(): Buffer[] {
  const raw = process.env.QAG_API_KEYS ?? "";
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => createHash("sha256").update(k).digest());
}

function keyMatches(candidate: string): boolean {
  const digest = createHash("sha256").update(candidate).digest();
  return configuredKeyHashes().some(
    (h) => h.length === digest.length && timingSafeEqual(h, digest)
  );
}

export interface AuthResult {
  ok: boolean;
  status: number;
  tier: string;
  error?: { code: string; message: string };
}

export function authorize(req: Request): AuthResult {
  const keysConfigured = configuredKeyHashes().length > 0;
  const presented =
    req.headers.get("x-api-key") ??
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";

  let tier = "beta-open";
  if (keysConfigured) {
    if (!presented) {
      return {
        ok: false,
        status: 401,
        tier: "none",
        error: {
          code: "missing_api_key",
          message: "Provide your key in the x-api-key header or as a Bearer token.",
        },
      };
    }
    if (!keyMatches(presented)) {
      return {
        ok: false,
        status: 403,
        tier: "none",
        error: { code: "invalid_api_key", message: "The presented API key is not recognized." },
      };
    }
    tier = "researcher";
  }

  const identity = presented || req.headers.get("x-forwarded-for") || "anonymous";
  const now = Date.now();
  const bucket = buckets.get(identity);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(identity, { count: 1, resetAt: now + WINDOW_MS });
  } else if (bucket.count >= LIMIT) {
    return {
      ok: false,
      status: 429,
      tier,
      error: {
        code: "rate_limited",
        message: `Limit is ${LIMIT} requests per minute per key. Retry after the window resets.`,
      },
    };
  } else {
    bucket.count += 1;
  }

  return { ok: true, status: 200, tier };
}

export function errorResponse(auth: AuthResult): Response {
  return Response.json(
    { error: auth.error },
    { status: auth.status, headers: { "x-qag-tier": auth.tier } }
  );
}
