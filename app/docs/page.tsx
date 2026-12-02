export default function Docs() {
  return (
    <>
      <h1>API documentation</h1>
      <p style={{ color: "var(--muted)" }}>
        Base URL: <code>https://saas.quantumaffinitygravity.com</code>. Authenticate with
        your key in the <code>x-api-key</code> header (or as a Bearer token). Rate limit: 60
        requests per minute per key. Every response includes provenance and validation
        status; invalid input returns an explicit JSON error naming the field, the expected
        shape, and what was received.
      </p>

      <h2>Endpoints</h2>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Path</th>
            <th>Purpose</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>GET</td>
            <td>
              <code>/api/health</code>
            </td>
            <td>Service + upstream data-fleet health</td>
          </tr>
          <tr>
            <td>GET</td>
            <td>
              <code>/api/v1/kinetics/galaxies</code>
            </td>
            <td>All indexed SPARC galaxies with headline fit statistics</td>
          </tr>
          <tr>
            <td>POST</td>
            <td>
              <code>/api/v1/kinetics/fit</code>
            </td>
            <td>Full fit + rotation curve for one galaxy</td>
          </tr>
          <tr>
            <td>POST</td>
            <td>
              <code>/api/v1/resonance</code>
            </td>
            <td>Resonance indices for one PDB target (research use only)</td>
          </tr>
        </tbody>
      </table>

      <h2>Examples</h2>
      <pre>
        <code>{`curl -X POST "https://saas.quantumaffinitygravity.com/api/v1/kinetics/fit" \\
     -H "x-api-key: qag_live_your_key_here" \\
     -H "Content-Type: application/json" \\
     -d '{"galaxy": "NGC3198"}'`}</code>
      </pre>
      <pre>
        <code>{`import requests

r = requests.post(
    "https://saas.quantumaffinitygravity.com/api/v1/resonance",
    headers={"x-api-key": "qag_live_your_key_here"},
    json={"target": "6VXX"},
)
print(r.json())`}</code>
      </pre>
      <pre>
        <code>{`const res = await fetch("https://saas.quantumaffinitygravity.com/api/v1/kinetics/galaxies", {
  headers: { "x-api-key": "qag_live_your_key_here" },
});
const data = await res.json();`}</code>
      </pre>

      <h2>Symbols and units</h2>
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Meaning</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>v_inf_kms</code>
            </td>
            <td>Asymptotic (flat) rotation velocity of the fitted curve</td>
            <td>km/s</td>
          </tr>
          <tr>
            <td>
              <code>r_aff_kpc</code>
            </td>
            <td>Affinity radius parameter of the QAG fit</td>
            <td>kpc</td>
          </tr>
          <tr>
            <td>
              <code>qag_red_chi2</code> / <code>mond_red_chi2</code> /{" "}
              <code>newton_red_chi2</code>
            </td>
            <td>Reduced chi-squared of each model against the observed rotation curve</td>
            <td>dimensionless</td>
          </tr>
          <tr>
            <td>
              <code>rotation_curve.points</code>
            </td>
            <td>[radius, observed velocity, velocity error, baryonic velocity] per point</td>
            <td>kpc, km/s, km/s, km/s</td>
          </tr>
          <tr>
            <td>
              <code>Molecular_Weight_kDa</code>
            </td>
            <td>Molecular weight of the indexed structural target</td>
            <td>kDa</td>
          </tr>
          <tr>
            <td>
              <code>Disruptive_Frequency_MHz</code>
            </td>
            <td>Resonance-engine disruptive frequency index</td>
            <td>MHz</td>
          </tr>
        </tbody>
      </table>

      <div className="notice">
        <strong>Validation status.</strong> Kinetics fit statistics are the QAG team&apos;s
        own fits to the public SPARC release and are labeled <em>team-fit</em> until
        independently validated. Resonance outputs are <em>research-use-only</em> model
        indices, not clinical or diagnostic claims.
      </div>
    </>
  );
}
