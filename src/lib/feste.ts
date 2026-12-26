import { heuteIso } from "./format";

export type Fest = "weihnachten" | "neujahr";

/** Neues Jahr, das am 1. Januar gefeiert wird. */
export const NEUES_JAHR = 2027;

// Beide Tage zählen mit. Danach sieht die Startseite von selbst wieder normal aus.
const FESTE: { fest: Fest; von: string; bis: string }[] = [
  { fest: "weihnachten", von: "2026-12-01", bis: "2026-12-28" },
  { fest: "neujahr", von: `${NEUES_JAHR}-01-01`, bis: `${NEUES_JAHR}-01-01` },
];

export function festAm(iso: string = heuteIso()): Fest | null {
  return FESTE.find((f) => iso >= f.von && iso <= f.bis)?.fest ?? null;
}

export function istFest(wert: string | undefined): wert is Fest {
  return FESTE.some((f) => f.fest === wert);
}
