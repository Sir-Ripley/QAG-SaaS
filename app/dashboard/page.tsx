import { VALIDATION, fetchPathogens, fetchReplication, fetchSparc } from "@/lib/data";

export const revalidate = 3600;

export default async function Dashboard() {
  let sparcError: string | null = null;
  let sparc: Awaited<ReturnType<typeof fetchSparc>> | null = null;
  try {
    sparc = await fetchSparc();
  } catch (e) {
    sparcError = e instanceof Error ? e.message : "SPARC service unreachable";
  }

  let pathogenError: string | null = null;
  let pathogens: Awaited<ReturnType<typeof fetchPathogens>> | null = null;
  try {
    pathogens = await fetchPathogens();
  } catch (e) {
    pathogenError = e instanceof Error ? e.message : "Resonance index unreachable";
  }

  let replicationNote: string | null = null;
  try {
    const replication = await fetchReplication();
    const phase0 = replication["phase0_reproduction"] as { status?: string } | undefined;
    if (phase0?.status) replicationNote = `Phase 0 reproduction: ${phase0.status}`;
  } catch {
    replicationNote = null;
  }

  const topGalaxies = sparc
    ? Object.entries(sparc.galaxies)
        .sort((a, b) => a[1].qag_red - b[1].qag_red)
        .slice(0, 8)
    : [];

  return (
    <>
      <h1>Dashboard</h1>
      <p style={{ color: "var(--muted)" }}>
        Live state of the two metered data services behind the API. Numbers below are read
        from the production data fleet at request time.
      </p>

      <section className="grid">
        <div className="card">
          <span className="tag">Kinetics service</span>
          {sparc ? (
            <>
              <div className="stat">{Object.keys(sparc.galaxies).length} galaxies</div>
              <p>
                Mean reduced χ² — QAG {sparc.averages.qag_chi2_red.toFixed(2)} · MOND{" "}
                {sparc.averages.mond_chi2_red.toFixed(2)} · Newton{" "}
                {sparc.averages.newton_chi2_red.toFixed(2)}. ΔBIC (MOND − QAG){" "}
                {sparc.averages.delta_bic_mond_minus_qag.toLocaleString()}.
              </p>
              {replicationNote ? <p>{replicationNote} (Replication Lab).</p> : null}
            </>
          ) : (
            <p>Unavailable: {sparcError}</p>
          )}
        </div>
        <div className="card">
          <span className="tag">Resonance service</span>
          {pathogens ? (
            <>
              <div className="stat">{pathogens.metadata.total_targets_indexed} targets</div>
              <p>
                {pathogens.metadata.engine} · {pathogens.metadata.environment}. Index
                updated {pathogens.metadata.last_updated}.
              </p>
            </>
          ) : (
            <p>Unavailable: {pathogenError}</p>
          )}
        </div>
      </section>

      {sparc ? (
        <>
          <h2>Best QAG fits in the sample</h2>
          <table>
            <thead>
              <tr>
                <th>Galaxy</th>
                <th>v∞ (km/s)</th>
                <th>r_aff (kpc)</th>
                <th>QAG χ²ᵣ</th>
                <th>MOND χ²ᵣ</th>
                <th>Newton χ²ᵣ</th>
              </tr>
            </thead>
            <tbody>
              {topGalaxies.map(([name, g]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{g.v_inf}</td>
                  <td>{g.r_aff}</td>
                  <td>{g.qag_red.toFixed(3)}</td>
                  <td>{g.mond_red.toFixed(3)}</td>
                  <td>{g.newt_red.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}

      <div className="notice">
        <strong>Kinetics validation:</strong> {VALIDATION.sparc.disclosure}
        <br />
        <strong>Resonance validation:</strong> {VALIDATION.resonance.disclosure}
      </div>
    </>
  );
}
