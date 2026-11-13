import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { erfassenPflicht } from "@/lib/auth";
import { ergebnisse, spieltag as spieltagLaden } from "@/lib/daten";
import { datumMitJahr, heuteIso } from "@/lib/format";
import { Seitenkopf } from "@/components/bausteine";
import { AbgesagtBanner } from "@/components/abgesagt-banner";
import { LoeschenKnopf } from "@/components/loeschen-knopf";
import { PlanFormular } from "../../plan-formular";
import { absageZuruecknehmen, spieltagAbsagen } from "../../aktionen";

export const metadata: Metadata = { title: "Spieltag ändern" };

export default async function SpieltagAendern({ params }: { params: Promise<{ id: string }> }) {
  await erfassenPflicht();
  const { id } = await params;
  const tag = await spieltagLaden(id);
  if (!tag) notFound();
  const erg = await ergebnisse([tag.id]);
  return (
    <>
      <Seitenkopf titel="Spieltag ändern" />
      <PlanFormular spieltag={tag} heute={heuteIso()} />
      {tag.abgesagt ? (
        <form action={absageZuruecknehmen} className="blatt" style={{ padding: 16, display: "grid", gap: 12, maxWidth: 560 }}>
          <input type="hidden" name="id" value={tag.id} />
          <AbgesagtBanner />
          <p>Dieser Spieltag ist abgesagt. Alle sehen das Banner auf der Startseite. Wenn ihr doch kegelt, nimm die Absage zurück.</p>
          <div className="knopfreihe">
            <button type="submit" className="knopf">Absage zurücknehmen</button>
          </div>
        </form>
      ) : erg.length === 0 && (
        <LoeschenKnopf
          aktion={spieltagAbsagen}
          id={tag.id}
          knopf="Spieltag absagen"
          frage={`Spieltag am ${datumMitJahr(tag.datum)} absagen? Alle sehen dann ein rotes Banner „Abgesagt“. Du kannst die Absage später zurücknehmen.`}
          ja="Absagen"
          nein="Doch nicht"
        />
      )}
    </>
  );
}
