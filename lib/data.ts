const SPARC_BASE =
  process.env.QAG_SPARC_DATA_URL ?? "https://qag-sparc-data-qag-works.vercel.app";
const DATA_BASE =
  process.env.QAG_DATA_URL ?? "https://qag-data-qag-works.vercel.app";

export interface GalaxyFit {
  v_inf: number;
  r_aff: number;
  qag_red: number;
  mond_red: number;
  newt_red: number;
  qag_rms: number;
  low_dof: boolean;
  pinned: boolean;
  pts: number[][];
}

export interface SparcDataset {
  provenance: Record<string, string>;
  averages: {
    qag_chi2_red: number;
    mond_chi2_red: number;
    newton_chi2_red: number;
    qag_median_red: number;
    delta_bic_mond_minus_qag: number;
    [key: string]: unknown;
  };
  schema: string;
  galaxies: Record<string, GalaxyFit>;
}

export interface PathogenIndex {
  metadata: {
    engine: string;
    environment: string;
    last_updated: string;
    total_targets_indexed: number;
    version: string;
  };
  pathogen_index: Record<string, Record<string, unknown>>;
}

export async function fetchSparc(): Promise<SparcDataset> {
  const res = await fetch(`${SPARC_BASE}/galaxies175.full.json`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`SPARC upstream returned ${res.status}`);
  return (await res.json()) as SparcDataset;
}

export async function fetchPathogens(): Promise<PathogenIndex> {
  const res = await fetch(`${DATA_BASE}/virology/master-pathogen-index.json`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Pathogen upstream returned ${res.status}`);
  return (await res.json()) as PathogenIndex;
}

export async function fetchReplication(): Promise<Record<string, unknown>> {
  const res = await fetch(`${SPARC_BASE}/replication.json`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Replication upstream returned ${res.status}`);
  return (await res.json()) as Record<string, unknown>;
}

export const VALIDATION = {
  sparc: {
    status: "team-fit",
    disclosure:
      "Fit statistics are the QAG team's own least-squares fits to the public SPARC release (Lelli, McGaugh & Schombert 2016). The underlying rotation-curve data is real and reproducible; the QAG model comparison has not been independently validated.",
  },
  resonance: {
    status: "research-use-only",
    disclosure:
      "Resonance indices are model outputs from the QAG Resonance Engine over indexed structural targets. Research use only — not a clinical, diagnostic, or therapeutic claim.",
  },
} as const;
