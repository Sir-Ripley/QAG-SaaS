import Link from "next/link";
import { fetchPathogens, fetchSparc } from "@/lib/data";

export const revalidate = 3600;

export default async function Home() {
  let galaxyCount = "—";
  let targetCount = "—";
  let qagChi2 = "—";
  try {
    const sparc = await fetchSparc();
    galaxyCount = String(Object.keys(sparc.galaxies).length);
    qagChi2 = sparc.averages.qag_chi2_red.toFixed(2);
  } catch {
    /* honest fallback: stats stay as dashes when upstream is unreachable */
  }
  try {
    const pathogens = await fetchPathogens();
    targetCount = String(pathogens.metadata.total_targets_indexed);
  } catch {
    /* same */
  }

  return (
    <>
      <section className="hero">
        <h1>
          Quantum Affinity Gravity, <span className="accent">as an API</span>
        </h1>
        <p>
          Metered access to the QAG kinetics fits over the full SPARC galaxy sample and the
          viral resonance index — every response carrying its data provenance and validation
          status, so you always know exactly what a number is and is not.
        </p>
        <div className="cta-row">
          <Link className="btn primary" href="/docs">
            Read the API docs
          </Link>
          <Link className="btn" href="/dashboard">
            Open the dashboard
          </Link>
          <Link className="btn" href="/pricing">
            Researcher tier — $30/mo
          </Link>
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <span className="tag">Kinetics</span>
          <div className="stat">{galaxyCount}</div>
          <h3>SPARC galaxies indexed</h3>
          <p>
            Per-galaxy QAG / MOND / Newton reduced-χ² fits over 3,391 rotation-curve points
            from the public SPARC release, with full provenance on every call.
          </p>
        </div>
        <div className="card">
          <span className="tag">Headline fit</span>
          <div className="stat">{qagChi2}</div>
          <h3>QAG mean reduced χ²</h3>
          <p>
            The team&apos;s own least-squares result across the sample, published with its
            replication-lab verdicts — failures included, labeled as team fits until
            independently validated.
          </p>
        </div>
        <div className="card">
          <span className="tag">Resonance</span>
          <div className="stat">{targetCount}</div>
          <h3>Structural targets indexed</h3>
          <p>
            Resonance-engine indices by PDB identifier — molecular weight, impedance, drift
            rates — behind a research-use-only safety gate.
          </p>
        </div>
      </section>

      <div className="notice">
        <strong>Validation policy.</strong> Computation is sold as computation. Fit
        statistics are labeled <em>team-fit</em> until independently reproduced, resonance
        outputs are <em>research-use-only</em>, and claims without runnable code and public
        outputs do not ship as endpoints.
      </div>
    </>
  );
}
