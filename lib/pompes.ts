/**
 * L'objectif de l'année : au moins cinquante pompes par jour, tous les jours.
 *
 * Rien ne se saisit à part : les pompes sont celles des séances. Tout se
 * recompte à l'affichage, une séance corrigée corrige donc aussi l'objectif.
 */

import { ajouterJours, differenceEnJours } from "./dates";
import type { Seance } from "./seances";

export const OBJECTIF_POMPES = 50;

/**
 * La première année où l'objectif compte. Avant, les jours réussis se voient
 * aussi, mais aucun ne passe pour manqué.
 */
export const PREMIERE_ANNEE = "2027";

/** Le nombre de pompes de chaque jour qui en a. */
export type PompesParJour = Map<string, number>;

/**
 * Séries × répétitions, toutes variantes du catalogue confondues (déclinées,
 * diamant, sur les genoux…) : leurs identifiants commencent tous par
 * « pompes ». Sans répétitions notées, il n'y a rien à compter.
 */
export function pompesParJour(seances: Seance[]): PompesParJour {
  const jours: PompesParJour = new Map();
  for (const s of seances) {
    const nombre = s.exercices
      .filter((e) => e.exerciceId.startsWith("pompes"))
      .reduce((n, e) => n + (e.series ?? 1) * (e.repetitions ?? 0), 0);
    if (nombre > 0) jours.set(s.date, (jours.get(s.date) ?? 0) + nombre);
  }
  return jours;
}

function atteint(jours: PompesParJour, date: string): boolean {
  return (jours.get(date) ?? 0) >= OBJECTIF_POMPES;
}

export type EtatDuJour = "atteint" | "entame" | "manque" | "neutre";

/** Un jour sans pompes n'est manqué qu'une fois passé, et si l'objectif courait. */
export function etatDuJour(jours: PompesParJour, date: string, aujourdhui: string): EtatDuJour {
  if (atteint(jours, date)) return "atteint";
  if (jours.has(date)) return "entame";
  return date.slice(0, 4) >= PREMIERE_ANNEE && date < aujourdhui ? "manque" : "neutre";
}

/**
 * Les jours réussis à la suite. La série en cours tient toute la journée :
 * tant qu'aujourd'hui n'est pas réussi, elle se compte jusqu'à hier.
 */
export function seriesDeJours(jours: PompesParJour, aujourdhui: string) {
  let enCours = 0;
  let date = atteint(jours, aujourdhui) ? aujourdhui : ajouterJours(aujourdhui, -1);
  while (atteint(jours, date)) {
    enCours += 1;
    date = ajouterJours(date, -1);
  }

  let meilleure = 0;
  let suite = 0;
  let veille: string | null = null;
  for (const jour of [...jours.keys()].filter((j) => atteint(jours, j)).sort()) {
    suite = veille !== null && ajouterJours(veille, 1) === jour ? suite + 1 : 1;
    meilleure = Math.max(meilleure, suite);
    veille = jour;
  }
  return { enCours, meilleure };
}

/**
 * Ce que donne une année. `jours` est le nombre de jours où l'objectif courait,
 * jusqu'à hier : aujourd'hui s'y ajoute dès qu'il est réussi, jamais comme un
 * échec.
 */
export function bilanAnnee(jours: PompesParJour, annee: string, aujourdhui: string) {
  const fini = atteint(jours, aujourdhui) ? aujourdhui : ajouterJours(aujourdhui, -1);
  const dernier = fini < `${annee}-12-31` ? fini : `${annee}-12-31`;
  const deLAnnee = [...jours].filter(([date]) => date.startsWith(annee));
  return {
    jours:
      annee < PREMIERE_ANNEE ? 0 : Math.max(0, differenceEnJours(`${annee}-01-01`, dernier) + 1),
    reussis: deLAnnee.filter(([date]) => atteint(jours, date)).length,
    total: deLAnnee.reduce((n, [, nombre]) => n + nombre, 0),
    /** Sans la journée en cours tant qu'elle n'est pas réussie : elle ferait baisser la moyenne. */
    totalJoursFinis: deLAnnee
      .filter(([date]) => date <= dernier)
      .reduce((n, [, nombre]) => n + nombre, 0),
    record: deLAnnee.reduce((n, [, nombre]) => Math.max(n, nombre), 0),
  };
}
