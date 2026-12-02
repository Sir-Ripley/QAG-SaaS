# QAG SaaS

Metered SaaS/API product for Quantum Affinity Gravity research tools, by
Ripley & Ripley Research. Live at **https://saas.quantumaffinitygravity.com**.

## What it serves

- **Kinetics API** — per-galaxy QAG / MOND / Newton fit statistics and full
  rotation curves over the 175-galaxy SPARC sample (3,391 points), read live
  from the QAG data fleet.
- **Resonance API** — QAG Resonance Engine indices by PDB target identifier,
  research-use-only.
- **Dashboard** — live service state, headline fit statistics, and the
  Replication Lab verdicts.
- **Docs** — endpoints, worked examples (cURL / Python / JavaScript), and a
  symbols-and-units table.

## Validation policy

Computation is sold as computation. Every API response carries `provenance`
and `validation` blocks:

- SPARC rotation-curve data is the public Lelli, McGaugh & Schombert (2016)
  release — real and reproducible.
- Fit statistics are the QAG team's own least-squares fits, labeled
  `team-fit` until independently validated.
- Resonance outputs are labeled `research-use-only`; they are model indices,
  not clinical or diagnostic claims.
- Claims without runnable code and public outputs do not ship as endpoints.

## Architecture

One Next.js (App Router) codebase: pages, protected API routes, Stripe
checkout, and Supabase-backed accounts/keys/usage (migration in
`supabase/migrations/`). No separate microservices. API keys are compared by
SHA-256 hash with timing-safe equality; per-key rate limiting is 60
requests/minute. Invalid input returns explicit JSON errors naming the
field, expected shape, and received value.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you have; unset keys = open beta
npm run dev
```

## Environment

See `.env.example`. Billing stays explicitly unconfigured (HTTP 503 with a
named reason) until `STRIPE_SECRET_KEY` and `STRIPE_PRICE_RESEARCHER` are
set — checkout is never simulated.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Service + upstream health |
| GET | `/api/v1/kinetics/galaxies` | All indexed galaxies + headline fits |
| POST | `/api/v1/kinetics/fit` | One galaxy's fit + rotation curve |
| POST | `/api/v1/resonance` | Resonance indices for one PDB target |
