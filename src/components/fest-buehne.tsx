"use client";

import { useState, type CSSProperties } from "react";
import type { Fest } from "@/lib/feste";
import styles from "./fest-buehne.module.css";

// Kegelraute von hinten nach vorn, damit die vorderen Kegel die hinteren verdecken.
const KEGEL = [
  { x: 250, y: 120 },
  { x: 229, y: 134 }, { x: 271, y: 134 },
  { x: 208, y: 148 }, { x: 250, y: 148 }, { x: 292, y: 148 },
  { x: 229, y: 162 }, { x: 271, y: 162 },
  { x: 250, y: 176 },
];
const KUGEL_START = 70;
const KUGEL_WEG = 460;
const KUGEL_MS = 1300;

const FARBEN = ["var(--gelb)", "var(--rot)", "var(--blau)"];
// Feste Werte statt Zufall, damit Server und Browser dasselbe zeichnen.
const FLOCKEN = Array.from({ length: 34 }, (_, i) => ({
  links: (i * 37 + 5) % 100,
  oben: (i * 53 + 11) % 92,
  groesse: 4 + ((i * 7) % 5),
  dauer: 7 + ((i * 5) % 6),
  verzug: -((i * 1.7) % 12),
  farbe: FARBEN[i % FARBEN.length],
}));

const RAKETEN = [
  { links: "61%", oben: "12%", groesse: 72, farbe: "var(--weiss)", verzug: 0 },
  { links: "75%", oben: "21%", groesse: 86, farbe: "var(--gelb)", verzug: 1.1 },
  { links: "91%", oben: "11%", groesse: 70, farbe: "var(--weiss)", verzug: 2.1 },
];

/** Festliche Bühne über der Startseite. Die Kugel lässt sich anstoßen und räumt alle Neune ab. */
export function FestBuehne({ fest, titel, children }: { fest: Fest; titel: string; children: React.ReactNode }) {
  const neujahr = fest === "neujahr";
  // 0 heißt: Die Kegel stehen. An Neujahr rollt die erste Kugel von selbst.
  const [wurf, setWurf] = useState(neujahr ? 1 : 0);

  return (
    <section className={`${styles.buehne} ${neujahr ? styles.neujahr : ""}`} aria-labelledby="fest">
      <Girlande wimpel={neujahr} />
      {neujahr && RAKETEN.map((r) => <Rakete key={r.links} {...r} />)}

      <div className={styles.text}>
        <h2 id="fest" className={`plakatschrift ${styles.titel}`}>{titel}</h2>
        {children}
        <button type="button" className="knopf knopf--hell knopf--klein" onClick={() => setWurf((n) => n + 1)}>
          {wurf === 0 ? "Kugel anstoßen" : "Noch mal"}
        </button>
      </div>

      <div className={styles.szene}>
        <svg key={wurf} viewBox="0 36 400 164" className={wurf > 0 ? styles.rollt : undefined} aria-hidden>
          {!neujahr && (
            <>
              <Tanne x={24} y={116} />
              <Tanne x={352} y={114} gross />
            </>
          )}
          <path
            className={styles.boden}
            d={neujahr
              ? "M-64 240 L-6 108 H1600 V240 Z"
              : "M-90 240 C-60 170 -50 118 0 111 S160 100 240 106 S380 116 480 106 S1100 118 1600 104 V240 Z"}
          />
          {KEGEL.map((k, i) => (
            <g key={i} transform={`translate(${k.x} ${k.y})`}>
              <g
                className={styles.kegel}
                style={{
                  "--weg": `${14 + ((i * 11) % 30)}px`,
                  "--dreh": `${i % 3 === 1 ? -84 : 82 + i * 2}deg`,
                  "--verzug": `${Math.round(((k.x - KUGEL_START - 24) / KUGEL_WEG) * KUGEL_MS)}ms`,
                } as CSSProperties}
              >
                <path d="M-6 0 C-12 -14 -9 -24 -4 -32 C-7 -44 7 -44 4 -32 C9 -24 12 -14 6 0 Z" fill="var(--weiss)" />
                <path d="M-5.5 -28 H5.5" stroke="var(--rot)" strokeWidth="3.5" />
                {neujahr ? <Partyhut farbe={FARBEN[i % 2]} /> : <Muetze />}
              </g>
            </g>
          ))}
          <g className={styles.kugel} style={{ "--strecke": `${KUGEL_WEG}px`, "--dauer": `${KUGEL_MS}ms` } as CSSProperties}>
            <g transform={`translate(${KUGEL_START} 160)`}>
              <g className={styles.dreher}>
                {!neujahr && <path d="M-5 -21 V-27 H5 V-21 M0 -27 a4 4 0 1 1 0.1 0" fill="var(--gelb)" />}
                <circle r="21" fill={neujahr ? "var(--blau)" : "var(--rot)"} />
                {neujahr ? (
                  <g fill="var(--ink)" stroke="none">
                    <circle cx="-5" cy="-9" r="3" /><circle cx="6" cy="-9" r="3" /><circle cx="1" cy="0" r="3" />
                  </g>
                ) : (
                  <path d="M-20 -4 L-10 5 L0 -4 L10 5 L20 -4" fill="none" stroke="var(--gelb)" strokeWidth="4" />
                )}
              </g>
            </g>
          </g>
        </svg>
        <div role="status">
          {wurf > 0 && <span key={wurf} className={styles.neune}>Alle Neune!</span>}
        </div>
      </div>

      <div className={styles.flocken} aria-hidden>
        {FLOCKEN.map((f, i) => (
          <span
            key={i}
            style={{
              left: `${f.links}%`,
              top: `${f.oben}%`,
              width: f.groesse,
              height: neujahr ? f.groesse * 1.8 : f.groesse,
              background: neujahr ? f.farbe : undefined,
              animationDuration: `${f.dauer}s`,
              animationDelay: `${f.verzug}s`,
            }}
          />
        ))}
      </div>
    </section>
  );
}

/** Schneedecke auf der Oberkante des Spieltag-Plakats. */
export function Schneehaube() {
  return (
    <svg className={styles.haube} viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden>
      <path
        d="M5 15 C2 6 14 3 30 5 C70 0 110 6 150 3 C200 0 250 6 300 3 C340 1 370 5 386 4 C398 5 399 13 393 17 C384 23 378 14 366 15 C352 16 352 24 338 23 C324 22 326 14 306 15 C280 16 276 20 262 19 C246 18 244 14 222 15 C204 16 206 24 190 23 C176 22 178 15 158 15 C136 15 132 21 116 20 C102 19 100 14 82 15 C66 16 66 24 50 23 C36 22 38 15 26 17 C16 21 8 21 5 15 Z"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Girlande({ wimpel }: { wimpel: boolean }) {
  return (
    <div className={styles.girlande} aria-hidden>
      {Array.from({ length: 9 }, (_, n) => (
        <svg key={n} viewBox="0 0 130 44" width="130" height="44">
          <path d="M0 2 Q65 34 130 2" fill="none" />
          {[{ x: 22, y: 11 }, { x: 65, y: 18 }, { x: 108, y: 11 }].map((p, i) => {
            const farbe = [...FARBEN, wimpel ? "var(--weiss)" : "var(--gruen)"][(n * 3 + i) % 4];
            return wimpel ? (
              <path key={i} d={`M${p.x - 11} ${p.y - 2} H${p.x + 11} L${p.x} ${p.y + 20} Z`} fill={farbe} />
            ) : (
              <g key={i} transform={`translate(${p.x} ${p.y})`}>
                <path d="M-3.5 -1 H3.5 V5 H-3.5 Z" fill="var(--ink)" />
                <path className={styles.birne} style={{ animationDelay: `${((n * 3 + i) % 4) * -0.7}s` }} d="M-4 5 C-10 12 -5 21 0 23 C5 21 10 12 4 5 Z" fill={farbe} />
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}

function Muetze() {
  return (
    <>
      <path d="M-7 -39 C-6 -50 2 -57 12 -50 C8 -49 7 -45 7 -39 Z" fill="var(--rot)" />
      <rect x="-9" y="-41" width="18" height="6" rx="3" fill="var(--weiss)" />
      <circle cx="13" cy="-49" r="3.6" fill="var(--weiss)" />
    </>
  );
}

function Partyhut({ farbe }: { farbe: string }) {
  return (
    <>
      <path d="M-7 -38 L0 -57 L7 -38 Z" fill={farbe} />
      <circle cx="0" cy="-58" r="3.4" fill="var(--weiss)" />
    </>
  );
}

function Tanne({ x, y, gross = false }: { x: number; y: number; gross?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${gross ? 1.15 : 0.9})`}>
      <path d="M-4 0 H4 V-10 H-4 Z" fill="var(--gelb-tief)" />
      <path d="M-26 -8 L-13 -28 H-19 L-8 -46 H-12 L0 -66 L12 -46 H8 L19 -28 H13 L26 -8 Z" fill="var(--gruen)" />
      <path d="M-8 -53 L0 -66 L8 -53 L3 -56 L0 -51 L-4 -56 Z" fill="var(--weiss)" />
    </g>
  );
}

function Rakete({ links, oben, groesse, farbe, verzug }: (typeof RAKETEN)[number]) {
  return (
    <svg
      className={styles.rakete}
      viewBox="-50 -50 100 100"
      width={groesse}
      height={groesse}
      style={{ left: links, top: oben, animationDelay: `${verzug}s` }}
      aria-hidden
    >
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <path d={`M0 -14 V${i % 2 ? -30 : -38}`} stroke={farbe} strokeWidth="4" strokeLinecap="round" />
          <circle cy={i % 2 ? -38 : -46} r="3" fill={i % 2 ? "var(--rot)" : farbe} />
        </g>
      ))}
    </svg>
  );
}
