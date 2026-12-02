import { authorize, errorResponse } from "@/lib/apiAuth";
import { VALIDATION, fetchPathogens } from "@/lib/data";

const PDB_PATTERN = /^[0-9][A-Za-z0-9]{3}$/;

export async function POST(req: Request) {
  const auth = authorize(req);
  if (!auth.ok) return errorResponse(auth);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      {
        error: {
          code: "invalid_json",
          message: "Request body must be JSON, e.g. {\"target\": \"6VXX\"}.",
        },
      },
      { status: 400 }
    );
  }

  const target =
    body && typeof body === "object" && "target" in body
      ? (body as { target: unknown }).target
      : undefined;
  if (typeof target !== "string" || !PDB_PATTERN.test(target.trim())) {
    return Response.json(
      {
        error: {
          code: "invalid_field",
          field: "target",
          expected: "4-character PDB identifier starting with a digit, e.g. \"6VXX\"",
          received: target ?? null,
        },
      },
      { status: 422 }
    );
  }

  try {
    const index = await fetchPathogens();
    const key = target.trim().toUpperCase();
    const entry = index.pathogen_index[key];
    if (!entry) {
      return Response.json(
        {
          error: {
            code: "target_not_indexed",
            field: "target",
            message: `"${key}" is a valid PDB identifier format but is not among the ${index.metadata.total_targets_indexed} indexed resonance targets.`,
          },
        },
        { status: 404 }
      );
    }
    return Response.json(
      {
        target: key,
        resonance: entry,
        engine: index.metadata,
        validation: VALIDATION.resonance,
      },
      { headers: { "x-qag-tier": auth.tier } }
    );
  } catch (e) {
    return Response.json(
      {
        error: {
          code: "upstream_unavailable",
          message: e instanceof Error ? e.message : "Resonance index unavailable.",
        },
      },
      { status: 502 }
    );
  }
}
