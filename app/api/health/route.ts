import { fetchPathogens, fetchSparc } from "@/lib/data";

export async function GET() {
  const checks: Record<string, string> = {};
  try {
    const sparc = await fetchSparc();
    checks.sparc = `ok (${Object.keys(sparc.galaxies).length} galaxies)`;
  } catch (e) {
    checks.sparc = `error: ${e instanceof Error ? e.message : "unknown"}`;
  }
  try {
    const pathogens = await fetchPathogens();
    checks.pathogens = `ok (${pathogens.metadata.total_targets_indexed} targets)`;
  } catch (e) {
    checks.pathogens = `error: ${e instanceof Error ? e.message : "unknown"}`;
  }
  const healthy = Object.values(checks).every((v) => v.startsWith("ok"));
  return Response.json(
    { status: healthy ? "ok" : "degraded", service: "qag-saas", checks },
    { status: healthy ? 200 : 503 }
  );
}
