"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconeCroix } from "./icones";
import { useLangue } from "./langue";

/** En dessous, ce n'est pas un clavier : une barre du navigateur qui se replie. */
const HAUTEUR_MIN_CLAVIER = 120;

/**
 * La partie de l'écran que le clavier laisse libre, ou null quand il est
 * fermé.
 *
 * Sur téléphone, le clavier ne rétrécit pas la page, il la recouvre : un
 * panneau calé en bas de l'écran passe dessous. Seul visualViewport dit ce qui
 * reste visible, et de combien Safari a fait glisser la page pour montrer le
 * champ.
 */
function useZoneSansClavier(actif: boolean) {
  const [zone, setZone] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    const vue = window.visualViewport;
    if (!actif || !vue) return;
    const mesurer = () => {
      const cache = document.documentElement.clientHeight - vue.height;
      // Une page zoomée réduit aussi la zone visible, sans aucun clavier.
      const clavier = vue.scale < 1.01 && cache > HAUTEUR_MIN_CLAVIER;
      setZone(clavier ? { top: vue.offsetTop, height: vue.height } : null);
    };
    mesurer();
    vue.addEventListener("resize", mesurer);
    vue.addEventListener("scroll", mesurer);
    return () => {
      vue.removeEventListener("resize", mesurer);
      vue.removeEventListener("scroll", mesurer);
      setZone(null);
    };
  }, [actif]);

  return zone;
}

/**
 * Panneau glissant depuis le bas, adapté à une utilisation au pouce.
 *
 * Sa hauteur ne dépend pas de son contenu : `outils` (la recherche) reste en
 * haut, `pied` (la validation) en bas, et seul le milieu défile. Une liste qui
 * se réduit pendant qu'on tape ne fait donc pas bouger le champ.
 */
export function Feuille({
  ouverte,
  onFermer,
  titre,
  outils,
  pied,
  children,
}: {
  ouverte: boolean;
  onFermer: () => void;
  titre: string;
  outils?: ReactNode;
  pied?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useLangue();
  const zone = useZoneSansClavier(ouverte);

  useEffect(() => {
    if (!ouverte) return;
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const surEchap = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer();
    };
    window.addEventListener("keydown", surEchap);
    return () => {
      document.body.style.overflow = precedent;
      window.removeEventListener("keydown", surEchap);
    };
  }, [ouverte, onFermer]);

  if (!ouverte) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label={t("Fermer", "Close")}
        onClick={onFermer}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <div
        className="pointer-events-none absolute inset-x-0 flex flex-col pt-[max(2.5rem,var(--haut-page))] lg:justify-center lg:p-8"
        style={zone ?? { top: 0, height: "100%" }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={titre}
          className="apparition pointer-events-auto mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col rounded-t-[14px] border-x border-t border-trait bg-surface lg:max-h-[760px] lg:rounded-boite lg:border"
        >
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-trait px-5 py-4">
            <h2 className="titre text-[20px] font-semibold leading-tight">{titre}</h2>
            <button
              onClick={onFermer}
              aria-label={t("Fermer", "Close")}
              className="-mr-2 -mt-1.5 flex h-9 w-9 items-center justify-center rounded-doux text-brume transition-colors hover:bg-creux hover:text-encre"
            >
              <IconeCroix className="h-5 w-5" />
            </button>
          </div>
          {outils && <div className="shrink-0 px-5 pb-3 pt-4">{outils}</div>}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-1">
            {children}
          </div>
          {pied && (
            <div
              className="shrink-0 border-t border-trait px-5 pt-3"
              style={{
                // Clavier ouvert, la barre d'accueil de l'iPhone est dessous.
                paddingBottom: zone ? "0.75rem" : "calc(0.75rem + env(safe-area-inset-bottom))",
              }}
            >
              {pied}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
