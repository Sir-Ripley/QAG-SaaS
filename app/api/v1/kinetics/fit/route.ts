import { authorize, errorResponse } from "@/lib/apiAuth";
import { VALIDATION, fetchSparc } from "@/lib/data";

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
          message: "Request body must be JSON, e.g. {\"galaxy\": \"NGC3198\"}.",
        },
      },
      { status: 400 }
    );
  }

  const galaxy =
    body && typeof body === "object" && "galaxy" in body
      ? (body as { galaxy: unknown }).galaxy
      : undefined;
  if (typeof galaxy !== "string" || galaxy.trim().length === 0) {
    return Response.json(
      {
        error: {
          code: "invalid_field",
          field: "galaxy",
          expected: "non-empty string naming a SPARC galaxy, e.g. \"NGC3198\"",
          received: galaxy ?? null,
        },
      },
      { status: 422 }
    );
  }

  try {
    const sparc = await fetchSparc();
    const match = Object.keys(sparc.galaxies).find(
      (n) => n.toLowerCase() === galaxy.trim().toLowerCase()
    );
    if (!match) {
      return Response.json(
        {
          error: {
            code: "galaxy_not_found",
            field: "galaxy",
            message: `"${galaxy}" is not one of the ${Object.keys(sparc.galaxies).length} indexed SPARC galaxies. GET /api/v1/kinetics/galaxies lists every valid name.`,
          },
        },
        { status: 404 }
      );
    }
    const g = sparc.galaxies[match];
    return Response.json(
      {
        galaxy: match,
        fit: {
          v_inf_kms: g.v_inf,
          r_aff_kpc: g.r_aff,
          qag_red_chi2: g.qag_red,
          mond_red_chi2: g.mond_red,
          newton_red_chi2: g.newt_red,
          qag_rms_kms: g.qag_rms,
          low_dof: g.low_dof,
          pinned: g.pinned,
        },
        rotation_curve: {
          columns: ["r_kpc", "vobs_kms", "err_kms", "v_baryon_kms"],
          points: g.pts,
        },
        provenance: sparc.provenance,
        validation: VALIDATION.sparc,
      },
      { headers: { "x-qag-tier": auth.tier } }
    );
  } catch (e) {
    return Response.json(
      {
        error: {
          code: "upstream_unavailable",
          message: e instanceof Error ? e.message : "SPARC data service unavailable.",
        },
      },
      { status: 502 }
    );
  }
}
