"use client";

import { useState } from "react";

export default function Pricing() {
  const [state, setState] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function checkout() {
    setState("working");
    setMessage(null);
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: { message?: string } };
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setState("error");
      setMessage(data.error?.message ?? "Checkout is unavailable right now.");
    } catch {
      setState("error");
      setMessage("Checkout request failed. Please try again.");
    }
  }

  return (
    <>
      <h1>Pricing</h1>
      <section className="grid">
        <div className="card">
          <span className="tag">Researcher</span>
          <div className="stat">$30/mo</div>
          <p>
            Full API access: kinetics fits over all 175 SPARC galaxies, the resonance index,
            60 requests/minute per key, provenance and validation status on every response.
          </p>
          <button className="btn primary" onClick={checkout} disabled={state === "working"}>
            {state === "working" ? "Opening checkout…" : "Subscribe with Stripe"}
          </button>
          {message ? <p style={{ color: "var(--accent)" }}>{message}</p> : null}
        </div>
        <div className="card">
          <span className="tag">Evaluation</span>
          <div className="stat">Beta</div>
          <p>
            During the open beta the API answers without a key at the same rate limit, so you
            can evaluate response shapes and validation labeling before subscribing.
          </p>
          <a className="btn" href="/docs">
            Try the endpoints
          </a>
        </div>
      </section>
      <div className="notice">
        Subscriptions provision an API key automatically once Stripe is connected. Until
        then, checkout reports its unconfigured state explicitly rather than simulating a
        purchase.
      </div>
    </>
  );
}
