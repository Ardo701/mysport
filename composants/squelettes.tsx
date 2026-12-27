"use client";

import type { ReactElement, ReactNode } from "react";
import { ChiffreVedette, GrilleStats, PaireStats, Stat } from "./jauges";
import { useLangue } from "./langue";
import { Carte, Colonne, Colonnes, EnTetePage, TitreSection } from "./ui";

/*
 * Les squelettes : la page qui arrive, dessinée en gris le temps que ses
 * données se chargent.
 *
 * Chacun passe par les composants de la vraie page (en-tête, titres, boîtes,
 * grilles) et pose des barres là où viendra le texte. Une barre se place dans
 * la ligne qu'elle remplace et prend la taille de sa police : la ligne garde
 * sa hauteur, et rien ne saute quand le contenu arrive.
 */

/** Une barre à la place d'un texte, à la hauteur de ses capitales. */
function Barre({ l }: { l: string }) {
  return (
    <span
      className="inline-block h-[0.72em] max-w-full rounded-[3px] bg-trait-vif/60"
      style={{ width: l }}
    />
  );
}

/** Un bouton, un sélecteur : un aplat à ses dimensions. */
function Bloc({ className }: { className: string }) {
  return <div className={`rounded-doux bg-trait-vif/60 ${className}`} />;
}

function ChampVide() {
  return (
    <div>
      <span className="surtitre mb-2 block">
        <Barre l="3.5rem" />
      </span>
      <Bloc className="h-12" />
    </div>
  );
}

/**
 * Deux squelettes se suivent au premier chargement, celui de la session puis
 * celui de la page. Calées sur la même origine, leurs animations s'enchaînent
 * sans à-coup.
 */
function synchroniser(element: HTMLElement | null) {
  for (const animation of element?.getAnimations?.() ?? []) animation.startTime = 0;
}

function Squelette({ children, className }: { children: ReactNode; className?: string }) {
  const { t } = useLangue();
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t("Chargement…", "Loading…")}</span>
      <div aria-hidden="true" ref={synchroniser} className="respiration">
        {children}
      </div>
    </div>
  );
}

/** Des lignes de séance, de longueurs inégales comme les vraies. */
function LignesSeance({ nombre }: { nombre: number }) {
  const largeurs = ["85%", "60%", "75%", "50%", "70%"];
  return (
    <div className="boite divide-y divide-trait overflow-hidden">
      {Array.from({ length: nombre }, (_, i) => (
        <div key={i} className="flex items-center gap-3.5 px-4 py-3">
          <div className="w-[34px] shrink-0 text-center">
            <p className="titre text-[19px] leading-none">
              <Barre l="1.25rem" />
            </p>
            <p className="mt-1 text-[11px]">
              <Barre l="1.5rem" />
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px]">
              <Barre l={largeurs[i % largeurs.length]} />
            </p>
            <p className="mt-0.5 text-[13px]">
              <Barre l="40%" />
            </p>
          </div>
          <p className="titre shrink-0 text-right text-[16px] leading-tight">
            <Barre l="2rem" />
            <span className="block font-sans text-[11px]">
              <Barre l="1.25rem" />
            </span>
          </p>
        </div>
      ))}
    </div>
  );
}

function CasesStats() {
  return (
    <GrilleStats>
      {["5rem", "6rem", "4.5rem", "5.5rem"].map((l) => (
        <Stat key={l} libelle={<Barre l={l} />} valeur={<Barre l="4rem" />} />
      ))}
    </GrilleStats>
  );
}

export function SqueletteAccueil() {
  return (
    <Squelette>
      <EnTetePage surtitre={<Barre l="9rem" />} titre={<Barre l="14rem" />} />
      <Colonnes>
        <Colonne>
          <Carte>
            <TitreSection titre={<Barre l="7rem" />} />
            <div className="boite p-4">
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px]">
                      <Barre l="0.6rem" />
                    </span>
                    <span className="titre text-[15px] leading-none">
                      <Barre l="1rem" />
                    </span>
                    <span className="mt-1 h-1.5 w-full rounded-full bg-trait-vif/60" />
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 border-t border-trait pt-3.5">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className={i > 0 ? "border-l border-trait pl-3.5" : ""}>
                    <p className="titre text-[22px] leading-tight">
                      <Barre l="3rem" />
                    </p>
                    <p className="text-[12px]">
                      <Barre l="3.5rem" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Carte>
          <Bloc className="h-12" />
          <Carte>
            <TitreSection titre={<Barre l="8.5rem" />} action={<Barre l="5.5rem" />} />
            <LignesSeance nombre={4} />
          </Carte>
        </Colonne>
        <Colonne>
          <Carte>
            <TitreSection titre={<Barre l="8rem" />} action={<Barre l="4.5rem" />} />
            <CasesStats />
          </Carte>
          <div className="boite px-4 py-3.5 text-[15px]">
            <Barre l="12rem" />
          </div>
        </Colonne>
      </Colonnes>
    </Squelette>
  );
}

export function SqueletteJournal() {
  return (
    <Squelette className="lg:max-w-[640px]">
      <EnTetePage
        surtitre={<Barre l="5rem" />}
        titre={<Barre l="7rem" />}
        action={<Bloc className="h-11 w-11 shrink-0" />}
      />
      <div className="space-y-8">
        {[5, 4].map((nombre) => (
          <Carte key={nombre}>
            <TitreSection titre={<Barre l="7.5rem" />} action={<Barre l="8rem" />} />
            <LignesSeance nombre={nombre} />
          </Carte>
        ))}
      </div>
    </Squelette>
  );
}

/** La vue Semaine, celle sur laquelle les statistiques s'ouvrent toujours. */
export function SqueletteStatistiques() {
  const moyenne = { valeur: <Barre l="4rem" />, libelle: <Barre l="5.5rem" /> };
  return (
    <Squelette>
      <EnTetePage
        titre={<Barre l="10rem" />}
        action={
          <div className="flex gap-2">
            <Bloc className="h-11 w-11" />
            <Bloc className="h-11 w-11" />
          </div>
        }
      />
      <Bloc className="mb-6 h-11 lg:max-w-[520px]" />
      <div className="mb-7 flex items-center justify-between gap-3 lg:max-w-[520px]">
        <Bloc className="h-10 w-11" />
        <div className="text-center">
          <p className="text-[16px]">
            <Barre l="9rem" />
          </p>
          <p className="text-[13px]">
            <Barre l="5.5rem" />
          </p>
        </div>
        <Bloc className="h-10 w-11" />
      </div>
      <Colonnes>
        <Colonne>
          <ChiffreVedette libelle={<Barre l="9rem" />} valeur={<Barre l="8rem" />} unite="">
            <p className="mt-2 text-[13px]">
              <Barre l="15rem" />
            </p>
            <PaireStats gauche={moyenne} droite={moyenne} />
          </ChiffreVedette>
          <section className="boite p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[15px]">
                  <Barre l="8rem" />
                </p>
                <p className="mt-0.5 text-[13px]">
                  <Barre l="6.5rem" />
                </p>
              </div>
              <div className="text-right">
                <p className="titre text-[19px] leading-tight">
                  <Barre l="5rem" />
                </p>
                <p className="text-[12px]">
                  <Barre l="3.5rem" />
                </p>
              </div>
            </div>
            <div className="mt-5 flex h-[170px] items-end gap-2">
              {[45, 70, 30, 85, 55, 40, 65].map((hauteur) => (
                <div
                  key={hauteur}
                  className="flex-1 rounded-[6px] bg-trait-vif/60"
                  style={{ height: `${hauteur}%` }}
                />
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className="flex-1 text-center text-[12px]">
                  <Barre l="0.6rem" />
                </span>
              ))}
            </div>
          </section>
          <Carte>
            <TitreSection titre={<Barre l="6.5rem" />} action={<Barre l="4rem" />} />
            <LignesSeance nombre={7} />
          </Carte>
        </Colonne>
        <Colonne>
          <Carte>
            <TitreSection titre={<Barre l="7.5rem" />} />
            <CasesStats />
          </Carte>
          <Carte>
            <TitreSection titre={<Barre l="11rem" />} />
            <div className="boite space-y-4 p-4">
              {["6rem", "7.5rem"].map((l) => (
                <div key={l}>
                  <p className="text-[14px]">
                    <Barre l={l} />
                  </p>
                  <div className="mt-2 h-1.5 rounded-[3px] bg-trait-vif/60" />
                </div>
              ))}
            </div>
          </Carte>
        </Colonne>
      </Colonnes>
    </Squelette>
  );
}

export function SquelettePompes() {
  const serie = { valeur: <Barre l="4rem" />, libelle: <Barre l="5.5rem" /> };
  return (
    <Squelette>
      <EnTetePage
        avant={
          <p className="mb-3 text-[14px]">
            <Barre l="6rem" />
          </p>
        }
        surtitre={<Barre l="8rem" />}
        titre={<Barre l="14rem" />}
        action={<Bloc className="h-11 w-11 shrink-0" />}
      />
      <Colonnes>
        <Colonne>
          <ChiffreVedette libelle={<Barre l="5rem" />} valeur={<Barre l="5rem" />} unite="">
            <Bloc className="mt-4 h-2" />
            <p className="mt-2.5 text-[13px]">
              <Barre l="10rem" />
            </p>
            <PaireStats gauche={serie} droite={serie} />
          </ChiffreVedette>
          <Carte>
            <TitreSection titre={<Barre l="6.5rem" />} />
            <div className="boite p-4">
              <div className="mb-3 flex items-center justify-between">
                <Bloc className="h-10 w-11" />
                <p className="text-[15px]">
                  <Barre l="8rem" />
                </p>
                <Bloc className="h-10 w-11" />
              </div>
              <div className="grid grid-cols-7 gap-1 pt-[25px]">
                {Array.from({ length: 35 }, (_, i) => (
                  <Bloc key={i} className="h-12" />
                ))}
              </div>
            </div>
          </Carte>
        </Colonne>
        <Colonne>
          <Carte>
            <TitreSection titre={<Barre l="4.5rem" />} />
            <CasesStats />
            <div className="boite mt-3 p-4">
              <Bloc className="h-[199px]" />
            </div>
          </Carte>
        </Colonne>
      </Colonnes>
    </Squelette>
  );
}

function SqueletteChronometre() {
  return (
    <Squelette>
      <EnTetePage
        surtitre={<Barre l="9rem" />}
        titre={<Barre l="10rem" />}
        detail={<LignesTexte largeurs={["100%", "95%", "60%"]} />}
      />
      <Carte className="lg:max-w-[560px]">
        <TitreSection titre={<Barre l="5rem" />} />
        <div className="boite space-y-4 p-4">
          {[2, 2, 1].map((champs, i) => (
            <div key={i}>
              <span className="surtitre mb-2 block">
                <Barre l="3rem" />
              </span>
              <div className={`grid gap-2 ${champs === 2 ? "grid-cols-2" : ""}`}>
                {Array.from({ length: champs }, (_, j) => (
                  <Bloc key={j} className="h-12" />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="boite mt-3 p-4">
          <p className="text-[13px]">
            <Barre l="5rem" />
          </p>
          <p className="titre mt-1 text-[32px] leading-none">
            <Barre l="5rem" />
          </p>
        </div>
        <Bloc className="mt-5 h-12" />
      </Carte>
    </Squelette>
  );
}

export function SqueletteProfil() {
  return (
    <Squelette>
      <EnTetePage surtitre={<Barre l="11rem" />} titre={<Barre l="7rem" />} />
      <Colonnes>
        <Colonne>
          <Carte>
            <ChiffreVedette libelle={<Barre l="5.5rem" />} valeur={<Barre l="7rem" />} unite="">
              <p className="mt-2 text-[13px]">
                <Barre l="9rem" />
              </p>
            </ChiffreVedette>
            <div className="boite mt-6 p-4">
              <div className="grid grid-cols-2 gap-3">
                <ChampVide />
                <ChampVide />
              </div>
              <Bloc className="mt-4 h-12" />
              <p className="mt-3 text-[12px] leading-relaxed">
                <LignesTexte largeurs={["100%", "95%", "90%", "50%"]} />
              </p>
            </div>
            <div className="mt-8">
              <TitreSection titre={<Barre l="5.5rem" />} />
              <div className="boite divide-y divide-trait">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="flex justify-between px-4 py-3 text-[15px]">
                    <Barre l="7rem" />
                    <Barre l="3.5rem" />
                  </div>
                ))}
              </div>
            </div>
          </Carte>
        </Colonne>
        <Colonne>
          <Carte>
            <TitreSection titre={<Barre l="4.5rem" />} />
            <Bloc className="h-[42px]" />
          </Carte>
        </Colonne>
      </Colonnes>
    </Squelette>
  );
}

export function SqueletteSeance() {
  return (
    <Squelette className="lg:max-w-[640px]">
      <EnTetePage
        avant={
          <p className="mb-3 text-[14px]">
            <Barre l="4.5rem" />
          </p>
        }
        surtitre={<Barre l="6rem" />}
        titre={<Barre l="13rem" />}
      />
      <div className="space-y-8">
        <div className="boite grid grid-cols-2 gap-3 p-4">
          <ChampVide />
          <ChampVide />
        </div>
        <Carte>
          <TitreSection titre={<Barre l="5.5rem" />} />
          <p className="boite mb-3 px-4 py-4 text-[13px] leading-relaxed">
            <LignesTexte largeurs={["100%", "95%", "40%"]} />
          </p>
          <Bloc className="h-12" />
        </Carte>
        <Carte>
          <TitreSection titre={<Barre l="4.5rem" />} action={<Barre l="3.5rem" />} />
          <div className="boite space-y-4 p-4">
            {["6.5rem", "7rem"].map((l) => (
              <div key={l}>
                <span className="surtitre mb-2 block">
                  <Barre l={l} />
                </span>
                <Bloc className="h-[49px] lg:h-[46px]" />
              </div>
            ))}
            <p className="text-[12px]">
              <Barre l="14rem" />
            </p>
          </div>
        </Carte>
        <Carte>
          <TitreSection titre={<Barre l="3.5rem" />} action={<Barre l="3.5rem" />} />
          <Bloc className="h-24" />
        </Carte>
      </div>
    </Squelette>
  );
}

export function SqueletteBienvenue() {
  return (
    <Squelette>
      <header className="mb-8">
        <p className="mb-1.5 text-[13px]">
          <Barre l="5rem" />
        </p>
        <p className="titre text-[30px] leading-[1.05]">
          <LignesTexte largeurs={["85%", "50%"]} />
        </p>
      </header>
      <div className="boite space-y-3.5 p-5">
        <ChampVide />
        <ChampVide />
        <p className="text-[12px] leading-relaxed">
          <LignesTexte largeurs={["100%", "95%", "45%"]} />
        </p>
      </div>
      <Bloc className="mt-8 h-12" />
    </Squelette>
  );
}

/**
 * Un paragraphe : une barre par ligne. Sur ordinateur, où la colonne est plus
 * large, le même texte en tient une de moins.
 */
function LignesTexte({ largeurs }: { largeurs: string[] }) {
  return largeurs.map((l, i) => (
    <span key={i} className={i === largeurs.length - 2 ? "block lg:hidden" : "block"}>
      <Barre l={l} />
    </span>
  ));
}

const PAR_PAGE: Record<string, () => ReactElement> = {
  "/": SqueletteAccueil,
  "/journal": SqueletteJournal,
  "/statistiques": SqueletteStatistiques,
  "/pompes": SquelettePompes,
  "/chronometre": SqueletteChronometre,
  "/profil": SqueletteProfil,
  "/seance": SqueletteSeance,
};

/** Le squelette de la page demandée, tant que la session n'est pas connue. */
export function SquelettePage({ chemin }: { chemin: string }) {
  const Page = PAR_PAGE[chemin] ?? SqueletteAccueil;
  return <Page />;
}
