import Link from "next/link";
import { darfErfassen, mitgliedPflicht } from "@/lib/auth";
import {
  anmeldeListe, anmeldungen, auswertung, einstellungen, ergebnisse, gossenjungenVon, jahresSpitze, letzterGewerteterSpieltag, mitglieder, namensKarte, naechsterSpieltag, spieltage, termine,
  type Einstellungen, type MitgliedKurz, type Spieltag,
} from "@/lib/daten";
import {
  datumKurz, datumMitJahr, euro, heuteIso, namenListe, nochTage, tageBis, uhrzeit, wochentagKurz,
} from "@/lib/format";
import { Banderole, Rangliste } from "@/components/bausteine";
import { AnmeldeAnzeige } from "@/components/anmelde-anzeige";
import { EigeneAnmeldung } from "@/components/eigene-anmeldung";
import { AbgesagtBanner } from "@/components/abgesagt-banner";
import { FestBuehne, Schneehaube } from "@/components/fest-buehne";
import festStyles from "@/components/fest-buehne.module.css";
import { festAm, istFest, NEUES_JAHR } from "@/lib/feste";
import styles from "./start.module.css";

const ART_NAME = { kegelabend: "Kegelabend", ausflug: "Ausflug", sonstiges: "Termin" } as const;

export default async function Start({ searchParams }: { searchParams: Promise<{ willkommen?: string; geplant?: string; abgesagt?: string; fest?: string }> }) {
  const profil = await mitgliedPflicht();
  const { willkommen, geplant, abgesagt, fest: vorschau } = await searchParams;
  const jahr = Number(heuteIso().slice(0, 4));

  const [kommende, leute, tageJahr, alleTage, naechster, e] = await Promise.all([
    termine("kommend", 6),
    mitglieder(false),
    spieltage(jahr),
    spieltage(),
    naechsterSpieltag(),
    einstellungen(),
  ]);
  const istAdmin = profil.rolle === "admin";
  // Admins können die Festdeko mit /?fest=neujahr oder /?fest=weihnachten vorab ansehen.
  const fest = istAdmin && istFest(vorschau) ? vorschau : festAm();
  const letzter = await letzterGewerteterSpieltag(alleTage);
  const anmeldeZeilen = naechster ? await anmeldungen(naechster.id) : [];
  const anmeldeStand = naechster ? anmeldeListe(anmeldeZeilen, leute) : null;
  const meineAntwort = anmeldeZeilen.find((a) => a.profil_id === profil.id)?.status ?? null;
  const erg = await ergebnisse([...new Set([...tageJahr.map((t) => t.id), ...(letzter ? [letzter.id] : [])])]);
  const namen = namensKarte(leute);

  // Termine sind nur noch für alles neben dem Kegeln da, etwa Ausflüge.
  const weitereTermine = kommende.filter((t) => t.art !== "kegelabend").slice(0, 3);
  const gjLetzter = letzter ? gossenjungenVon(letzter, erg, namen) : null;
  const jahrErg = erg.filter((e) => tageJahr.some((t) => t.id === e.spieltag_id));
  const zeilen = auswertung(tageJahr, jahrErg, leute);
  // Gossenjunge ist ein Jahrestitel: die meisten Gossen im laufenden Jahr.
  const gj = jahresSpitze(zeilen, "gossen");
  const gespielt = tageJahr.filter((t) => jahrErg.some((e) => e.spieltag_id === t.id)).length;
  const letzteErg = letzter ? erg.filter((e) => e.spieltag_id === letzter.id) : [];
  const meisteSiege = letzteErg.reduce((m, e) => Math.max(m, e.siege), 0);

  return (
    <>
      <h1 className="nur-bildschirmleser">Start</h1>
      {willkommen && <p className="erfolg" role="status">Passt. Ab jetzt meldest du dich mit deinem neuen Passwort an.</p>}
      {geplant && <p className="erfolg" role="status">Spieltag gespeichert.</p>}
      {abgesagt && <p className="erfolg" role="status">Absage gespeichert. Alle sehen jetzt das Banner.</p>}

      {fest === "weihnachten" && (
        <FestBuehne fest={fest} titel="Frohe Weihnachten">
          <p>Schöne Feiertage, {profil.vorname}! Die Kegel haben sich schon mal schick gemacht.</p>
        </FestBuehne>
      )}
      {fest === "neujahr" && (
        <>
          <FestBuehne fest={fest} titel={`Prosit ${NEUES_JAHR}!`}>
            <p>Frohes neues Jahr, {profil.vorname}! Alle Zähler stehen wieder auf null. Auch die Gossen.</p>
          </FestBuehne>
          <Rueckblick jahr={NEUES_JAHR - 1} alleTage={alleTage} leute={leute} />
        </>
      )}

      {/* Am Handy eine Spalte in fester Reihenfolge, am PC zwei unabhängige Stapel. */}
      <div className={styles.raster}>
        <div className={styles.spalte}>
          <div className={styles.platzPlakat}>
            <Plakat spieltag={naechster} kannErfassen={darfErfassen(profil)} anmeldeStand={anmeldeStand} ichId={profil.id} meineAntwort={meineAntwort} verschneit={fest === "weihnachten"} />
          </div>

          {weitereTermine.length > 0 && (
            <div className={styles.platzDanach}>
              <Banderole titel="Weitere Termine" farbe="blau" link={{ href: "/termine", text: "Alle Termine" }} id="danach">
                <ul className={styles.terminListe}>
                  {weitereTermine.map((t) => (
                    <li key={t.id}>
                      <span className={styles.terminDatum}>
                        <span className="versal">{wochentagKurz(t.datum)}</span>
                        <strong className="zahl">{datumKurz(t.datum)}</strong>
                      </span>
                      <span>
                        <strong>{t.titel ?? ART_NAME[t.art]}</strong>
                        <span className={styles.notiz}> {[uhrzeit(t.uhrzeit) && `${uhrzeit(t.uhrzeit)} Uhr`, t.ort].filter(Boolean).join(" · ")}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Banderole>
            </div>
          )}

          {letzter && (
            <div className={styles.platzLetzter}>
              <Banderole titel="Letzter Spieltag" link={{ href: `/spieltage/${letzter.id}`, text: "Zum Spieltag" }} id="letzter">
                <div className="blatt-inhalt">
                  <p><strong className="zahl">{datumMitJahr(letzter.datum)}</strong> · {letzteErg.length} dabei</p>
                  {meisteSiege > 0 && (
                    <p className={styles.notiz}>
                      Meiste Siege: {namenListe(letzteErg.filter((e) => e.siege === meisteSiege).map((e) => namen.get(e.profil_id) ?? "?"))} ({meisteSiege})
                      {gjLetzter && gjLetzter.anzahl > 0 && <> · Meiste Gossen: {namenListe(gjLetzter.namen)} ({gjLetzter.anzahl})</>}
                    </p>
                  )}
                </div>
              </Banderole>
            </div>
          )}
        </div>

        <div className={styles.spalte}>
          <div className={styles.platzGossen}>
            <Banderole titel={`${gj && gj.namen.length > 1 ? "Gossenjungen" : "Gossenjunge"} ${jahr}`} id="gossenjunge">
              <div className="blatt-inhalt">
                {gj ? (
                  <>
                    <p className={styles.titeltraeger}>
                      <span className="plakatschrift--tinte">{namenListe(gj.namen)}</span>
                      <span className="zahl">{gj.namen.length > 1 ? `je ${gj.anzahl}` : gj.anzahl}</span>
                    </p>
                    <p className={styles.notiz}>
                      {gj.namen.length > 1 ? "Teilen sich den Titel. " : ""}
                      Die meisten Gossen in {jahr}, Stand nach {gespielt} {gespielt === 1 ? "Spieltag" : "Spieltagen"}.
                    </p>
                  </>
                ) : (
                  <p className={styles.notiz}>
                    Noch kein Gossenjunge in {jahr}. Den Titel bekommt, wer im Jahr die meisten Gossen wirft.
                  </p>
                )}
              </div>
            </Banderole>
          </div>

          <div className={styles.platzKoenig}>
            <Banderole titel={`Kegelkönig ${jahr} · Siege`} farbe="blau" link={{ href: "/statistik", text: "Statistik" }} id="kegelkoenig">
              <Rangliste
                eintraege={zeilen.map((z) => ({ id: z.profil_id, name: z.name, wert: z.siege, hervorgehoben: z.profil_id === profil.id })).sort((a, b) => b.wert - a.wert).slice(0, 3)}
                ariaEinheit={(n) => (n === 1 ? "1 Sieg" : `${n} Siege`)}
                leer={`Noch keine Siege in ${jahr}. Der Erste kann noch jeder werden.`}
              />
            </Banderole>
          </div>

          {(e?.kasse_stand != null || istAdmin) && (
            <div className={styles.platzKasse}>
              <Kasse werte={e} istAdmin={istAdmin} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** An Neujahr: die Titelträger des alten Jahres. */
async function Rueckblick({ jahr, alleTage, leute }: { jahr: number; alleTage: Spieltag[]; leute: MitgliedKurz[] }) {
  const tage = alleTage.filter((t) => t.datum.startsWith(`${jahr}-`));
  const erg = await ergebnisse(tage.map((t) => t.id));
  if (erg.length === 0) return null;
  const zeilen = auswertung(tage, erg, leute);
  const abende = new Set(erg.map((e) => e.spieltag_id)).size;
  const titel = ([["Kegelkönig", "siege", "Siege"], ["Gossenjunge", "gossen", "Gossen"], ["Meiste alle Neune", "alle_neune", "Mal"]] as const)
    .map(([name, wert, einheit]) => ({ name, einheit, spitze: jahresSpitze(zeilen, wert) }));
  return (
    <Banderole titel={`Das war ${jahr}`} farbe="blau" link={{ href: `/statistik?jahr=${jahr}`, text: "Statistik" }} id="rueckblick">
      <dl className={`blatt-inhalt ${festStyles.rueckblick}`}>
        {titel.map(({ name, einheit, spitze }) => spitze && (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{namenListe(spitze.namen)}</dd>
            <dd>{spitze.anzahl} {einheit}</dd>
          </div>
        ))}
        <div>
          <dt>Gekegelt</dt>
          <dd>{abende} {abende === 1 ? "Abend" : "Abende"}</dd>
        </div>
      </dl>
    </Banderole>
  );
}

function Plakat({ spieltag, kannErfassen, anmeldeStand, ichId, meineAntwort, verschneit }: {
  spieltag: Spieltag | null;
  kannErfassen: boolean;
  anmeldeStand: { dabei: MitgliedKurz[]; abgesagt: MitgliedKurz[]; offen: MitgliedKurz[] } | null;
  ichId: string;
  meineAntwort: "dabei" | "abgesagt" | null;
  verschneit: boolean;
}) {
  if (!spieltag) {
    return (
      <section className={`${styles.plakat} ${styles.plakatLeer}`} aria-labelledby="naechster">
        {verschneit && <Schneehaube />}
        <h2 id="naechster" className="versal">Nächster Spieltag</h2>
        <p className={styles.plakatText}>
          Der nächste Kegelabend steht noch nicht fest. Laut Satzung legen wir ihn gemeinsam fest.
        </p>
        <div className="knopfreihe">
          {kannErfassen && <Link href="/spieltage/planen" className="knopf">Spieltag planen</Link>}
          <Link href="/spieltage" className="knopf knopf--hell">Zu den Spieltagen</Link>
        </div>
      </section>
    );
  }
  const tage = tageBis(spieltag.datum);
  const abgesagt = spieltag.abgesagt;
  return (
    <section className={`${styles.plakat} ${abgesagt ? styles.plakatAbgesagt : ""}`} aria-labelledby="naechster">
      {abgesagt ? <AbgesagtBanner ton="aufkleber" /> : verschneit && <Schneehaube />}
      <h2 id="naechster" className="versal">Nächster Spieltag</h2>
      <p className={`plakatschrift ${styles.datum}`}>
        {wochentagKurz(spieltag.datum)}, {datumKurz(spieltag.datum)}
      </p>
      <p className={styles.ort}>
        {[uhrzeit(spieltag.uhrzeit) && `${uhrzeit(spieltag.uhrzeit)} Uhr`, spieltag.ort].filter(Boolean).join(" · ") || "Ort und Uhrzeit folgen"}
      </p>
      {spieltag.notiz && <p className={styles.plakatText}>{spieltag.notiz}</p>}
      {abgesagt ? (
        <p className={styles.plakatText}>Dieser Kegelabend fällt aus.</p>
      ) : (
        <>
          <EigeneAnmeldung key={spieltag.id} spieltagId={spieltag.id} start={meineAntwort} />
          {anmeldeStand && <AnmeldeAnzeige liste={anmeldeStand} ichId={ichId} />}
          <div className={styles.stoerer} role="img" aria-label={nochTage(spieltag.datum)}>
            {tage === 0 ? (
              <span className={styles.stoererWort}>Heute!</span>
            ) : tage === 1 ? (
              <span className={styles.stoererWort}>Morgen</span>
            ) : (
              <>
                <span className={styles.stoererKlein}>noch</span>
                <span className={styles.stoererZahl}>{tage}</span>
                <span className={styles.stoererKlein}>Tage</span>
              </>
            )}
          </div>
        </>
      )}
      <div className="knopfreihe">
        {tage === 0 && kannErfassen && !abgesagt && <Link href={`/spieltage/${spieltag.id}/erfassen`} className="knopf">Spieltag erfassen</Link>}
        {kannErfassen && !abgesagt && <Link href={`/spieltage/${spieltag.id}/anmeldungen`} className="knopf knopf--hell">Anmeldungen</Link>}
        {(tage > 0 || abgesagt) && kannErfassen && <Link href={`/spieltage/${spieltag.id}/planen`} className="knopf knopf--hell">Ändern</Link>}
        <Link href="/spieltage" className="knopf knopf--hell">Zu den Spieltagen</Link>
      </div>
    </section>
  );
}

function Kasse({ werte, istAdmin }: { werte: Einstellungen | null; istAdmin: boolean }) {
  const stand = werte?.kasse_stand == null ? null : Number(werte.kasse_stand);
  return (
    <Banderole titel="Vereinskasse" id="kasse" link={istAdmin ? { href: "/verwaltung#kasse", text: "Eintragen" } : undefined}>
      <div className="blatt-inhalt">
        {stand === null ? (
          <p className={styles.notiz}>Noch kein Kassenstand eingetragen. Das geht in der Verwaltung.</p>
        ) : (
          <p className={styles.kasseStand}>
            <strong className="zahl">{euro(stand)}</strong>
            {werte?.kasse_stand_am && <span className={styles.notiz}>Stand {datumMitJahr(werte.kasse_stand_am)}</span>}
          </p>
        )}
      </div>
    </Banderole>
  );
}
