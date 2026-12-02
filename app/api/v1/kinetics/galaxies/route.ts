import { authorize, errorResponse } from "@/lib/apiAuth";
import { VALIDATION, fetchSparc } from "@/lib/data";

export async function GET(req: Request) {
  const auth = authorize(req);
  if (!auth.ok) return errorResponse(auth);
  try {
    const sparc = await fetchSparc();
    const names = Object.keys(sparc.galaxies);
    return Response.json(
      {
        count: names.length,
        averages: sparc.averages,
        galaxies: names.map((name) => {
          const g = sparc.galaxies[name];
          return {
            name,
            v_inf_kms: g.v_inf,
            r_aff_kpc: g.r_aff,
            qag_red_chi2: g.qag_red,
            mond_red_chi2: g.mond_red,
            newton_red_chi2: g.newt_red,
            points: g.pts.length,
          };
        }),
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
