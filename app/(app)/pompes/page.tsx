"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import {
  IconeChevronDroite,
  IconeChevronGauche,
  IconeCoche,
  IconePlus,
} from "@/composants/icones";
import { ChiffreVedette, GrilleStats, PaireStats, Stat } from "@/composants/jauges";
import { useLangue, type Langue } from "@/composants/langue";
import { SquelettePompes } from "@/composants/squelettes";
import {
  ActionTete,
  BoutonFleche,
  Carte,
  Colonne,
  Colonnes,
  EnTetePage,
  TitreSection,
} from "@/composants/ui";
import {
  ajouterJours,
  aujourdhuiISO,
  debutDeMois,
  jourDeLaSemaine,
  joursCourts,
  libelleDate,
  libelleJour,
  libelleMois,
  libelleMoisCourt,
} from "@/lib/dates";
import {
  OBJECTIF_POMPES,
  PREMIERE_ANNEE,
  bilanAnnee,
  etatDuJour,
  pompesParJour,
  seriesDeJours,
  type EtatDuJour,
  type PompesParJour,
} from "@/lib/pompes";
import { compte, nombre } from "@/lib/seances";

/** L'objectif de pompes, à lire seulement : elles se notent dans les séances. */
export default function PagePompes() {
  const { langue, t } = useLangue();
  const aujourdhui = useAujourdhui();
  const seances = useQuery(api.seances.mesSeances);
  const jours = useMemo(() => (seances ? pompesParJour(seances) : null), [seances]);
  // Le mois affiché ; null tant qu'on n'a pas bougé, c'est-à-dire le mois en cours.
  const [moisChoisi, setMoisChoisi] = useState<string | null>(null);

  if (!aujourdhui || !jours) return <SquelettePompes />;

  const mois = moisChoisi ?? debutDeMois(aujourdhui);
  const faites = jours.get(aujourdhui) ?? 0;
  const reste = OBJECTIF_POMPES - faites;
  const series = seriesDeJours(jours, aujourdhui);
  const enJours = (n: number) => ({
    valeur: nombre(n, langue),
    unite: langue === "fr" ? (n > 1 ? "jours" : "jour") : n === 1 ? "day" : "days",
  });

  return (
    <div>
      <EnTetePage
        avant={
          <Link
            href="/statistiques"
            className="mb-3 inline-flex items-center gap-1 text-[14px] font-medium text-brume transition-colors hover:text-encre"
          >
            <IconeChevronGauche className="h-4 w-4" />
            {t("Statistiques", "Statistics")}
          </Link>
        }
        surtitre={t("Objectif de l'année", "Goal of the year")}
        titre={t(`${OBJECTIF_POMPES} pompes par jour`, `${OBJECTIF_POMPES} push-ups a day`)}
        action={
          <ActionTete href="/seance" libelle={t("Ajouter une séance", "Add a workout")}>
            <IconePlus className="h-[22px] w-[22px]" />
          </ActionTete>
        }
      />

      <Colonnes>
        <Colonne>
          <ChiffreVedette
            libelle={t("Aujourd'hui", "Today")}
            valeur={nombre(faites, langue)}
            unite={`/ ${OBJECTIF_POMPES}`}
          >
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-piste">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.min(1, faites / OBJECTIF_POMPES) * 100}%` }}
              />
            </div>
            {reste > 0 ? (
              <p className="mt-2.5 text-[13px] text-brume">
                {t(`Encore ${reste} pour aujourd'hui`, `${reste} to go today`)}
              </p>
            ) : (
              <p className="mt-2.5 flex items-center gap-1 text-[13px] font-semibold text-vert">
                <IconeCoche className="h-4 w-4" />
                {t("Objectif atteint", "Goal reached")}
              </p>
            )}
            <PaireStats
              gauche={{ ...enJours(series.enCours), libelle: t("série en cours", "current streak") }}
              droite={{
                ...enJours(series.meilleure),
                libelle: t("meilleure série", "best streak"),
              }}
            />
          </ChiffreVedette>

          <Mois jours={jours} aujourdhui={aujourdhui} mois={mois} onMois={setMoisChoisi} />
        </Colonne>

        <Colonne>
          <Annee jours={jours} annee={mois.slice(0, 4)} aujourdhui={aujourdhui} />
        </Colonne>
      </Colonnes>
    </div>
  );
}

/**
 * La date de l'appareil, relue au retour dans l'application : installée, elle
 * reste ouverte d'un jour sur l'autre, et afficherait au matin l'objectif
 * atteint la veille.
 */
function useAujourdhui() {
  const [aujourdhui, setAujourdhui] = useState<string | null>(null);
  useEffect(() => {
    const relire = () => setAujourdhui(aujourdhuiISO());
    relire();
    document.addEventListener("visibilitychange", relire);
    return () => document.removeEventListener("visibilitychange", relire);
  }, []);
  return aujourdhui;
}

function comptePompes(n: number, langue: Langue) {
  return compte(n, langue, ["pompe", "pompes"], ["push-up", "push-ups"]);
}

/** Le mois jour par jour, avec le nombre de pompes de chacun. */
function Mois({
  jours,
  aujourdhui,
  mois,
  onMois,
}: {
  jours: PompesParJour;
  aujourdhui: string;
  mois: string;
  onMois: (mois: string) => void;
}) {
  const { langue, t } = useLangue();
  const nombreJours = Number(ajouterJours(debutDeMois(mois, 1), -1).slice(8));

  const styles: Record<EtatDuJour, string> = {
    atteint: "bg-accent text-sur-accent",
    entame: "bg-accent/25 text-encre",
    manque: "bg-creux text-brume",
    neutre: "text-brume",
  };

  return (
    <Carte>
      <TitreSection titre={t("Jour par jour", "Day by day")} />
      <div className="boite p-4">
        <div className="mb-3 flex items-center justify-between">
          <BoutonFleche
            libelle={t("Mois précédent", "Previous month")}
            disabled={false}
            onClick={() => onMois(debutDeMois(mois, -1))}
          >
            <IconeChevronGauche className="h-[18px] w-[18px]" />
          </BoutonFleche>
          <p className="text-[15px] font-semibold first-letter:uppercase">
            {libelleMois(mois, langue)}
          </p>
          <BoutonFleche
            libelle={t("Mois suivant", "Next month")}
            disabled={mois >= debutDeMois(aujourdhui)}
            onClick={() => onMois(debutDeMois(mois, 1))}
          >
            <IconeChevronDroite className="h-[18px] w-[18px]" />
          </BoutonFleche>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {joursCourts(langue).map((l, i) => (
            <span key={i} className="pb-1 text-center text-[11px] font-semibold text-brume">
              {l}
            </span>
          ))}
          {Array.from({ length: jourDeLaSemaine(mois) - 1 }, (_, i) => (
            <span key={`vide-${i}`} />
          ))}
          {Array.from({ length: nombreJours }, (_, i) => {
            const date = ajouterJours(mois, i);
            const faites = jours.get(date) ?? 0;
            const futur = date > aujourdhui;
            return (
              <div
                key={date}
                role="img"
                aria-label={`${libelleDate(date, langue)}${futur ? "" : `, ${comptePompes(faites, langue)}`}`}
                className={`chiffres flex h-12 flex-col items-center justify-center rounded-doux ${
                  futur ? "text-brume-faible/50" : styles[etatDuJour(jours, date, aujourdhui)]
                } ${date === aujourdhui ? "ring-1 ring-inset ring-trait-vif" : ""}`}
              >
                <span className="text-[14px] font-semibold leading-none">{i + 1}</span>
                {faites > 0 && <span className="mt-1 text-[11px] leading-none">{faites}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </Carte>
  );
}

/** L'année du mois affiché : ses chiffres, puis tous ses jours, un mois par ligne. */
function Annee({
  jours,
  annee,
  aujourdhui,
}: {
  jours: PompesParJour;
  annee: string;
  aujourdhui: string;
}) {
  const { langue, t } = useLangue();
  const bilan = bilanAnnee(jours, annee, aujourdhui);

  const couleurs: Record<EtatDuJour, string> = {
    atteint: "bg-accent",
    entame: "bg-accent/45",
    manque: "bg-trait-vif",
    neutre: "bg-piste",
  };
  const legende: { etat: EtatDuJour; libelle: string }[] = [
    { etat: "atteint", libelle: t(`${OBJECTIF_POMPES} ou plus`, `${OBJECTIF_POMPES} or more`) },
    { etat: "entame", libelle: t(`moins de ${OBJECTIF_POMPES}`, `under ${OBJECTIF_POMPES}`) },
    { etat: "manque", libelle: t("aucune", "none") },
  ];

  return (
    <Carte>
      <TitreSection titre={t(`En ${annee}`, `In ${annee}`)} />
      <GrilleStats>
        <Stat
          libelle={t("Jours réussis", "Days reached")}
          valeur={nombre(bilan.reussis, langue)}
          unite={bilan.jours > 0 ? t(`sur ${bilan.jours}`, `of ${bilan.jours}`) : undefined}
        />
        <Stat
          libelle={t("Moyenne par jour", "Average per day")}
          valeur={
            bilan.jours > 0 ? nombre(Math.round(bilan.totalJoursFinis / bilan.jours), langue) : "—"
          }
        />
        <Stat libelle={t("Total", "Total")} valeur={nombre(bilan.total, langue)} />
        <Stat libelle={t("Meilleur jour", "Best day")} valeur={nombre(bilan.record, langue)} />
      </GrilleStats>

      <div className="boite mt-3 p-4">
        <div
          role="img"
          aria-label={t(
            `Les jours de ${annee} : ${bilan.reussis} réussis`,
            `The days of ${annee}: ${bilan.reussis} reached`,
          )}
          className="space-y-[3px]"
        >
          {Array.from({ length: 12 }, (_, m) => {
            const mois = debutDeMois(`${annee}-01-01`, m);
            const nombreJours = Number(ajouterJours(debutDeMois(mois, 1), -1).slice(8));
            return (
              <div
                key={mois}
                className="grid grid-cols-[2.1rem_repeat(31,minmax(0,1fr))] items-center gap-[2px]"
              >
                <span className="text-[11px] leading-none text-brume">
                  {libelleMoisCourt(mois, langue)}
                </span>
                {Array.from({ length: nombreJours }, (_, i) => {
                  const date = ajouterJours(mois, i);
                  return (
                    <span
                      key={date}
                      title={
                        date <= aujourdhui
                          ? `${libelleJour(date, langue)} · ${comptePompes(jours.get(date) ?? 0, langue)}`
                          : undefined
                      }
                      className={`aspect-square rounded-[2px] ${
                        couleurs[etatDuJour(jours, date, aujourdhui)]
                      } ${date === aujourdhui ? "outline outline-[1.5px] outline-encre" : ""}`}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-brume">
          {legende.map(({ etat, libelle }) => (
            <li key={etat} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-[2px] ${couleurs[etat]}`} />
              {libelle}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-2.5 text-[12px] leading-relaxed text-brume">
        {annee < PREMIERE_ANNEE
          ? t(
              `L'objectif compte à partir du 1er janvier ${PREMIERE_ANNEE}.`,
              `The goal counts from 1 January ${PREMIERE_ANNEE}.`,
            )
          : t(
              "Les pompes viennent de tes séances : séries × répétitions, toutes variantes comprises.",
              "Push-ups come from your workouts: sets × reps, every variation included.",
            )}
      </p>
    </Carte>
  );
}
