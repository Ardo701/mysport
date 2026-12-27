/**
 * Rattrapages ponctuels sur les données déjà enregistrées.
 *
 * Une valeur par défaut ne vaut que pour une ligne écrite après coup : changer
 * une constante ne rattrape rien de ce qui est déjà en base — d'où ce module.
 *
 * `scripts/deployer.mjs` appelle `appliquer` après chaque déploiement. Chaque
 * rattrapage laisse son nom dans la table `migrations` et ne repasse jamais :
 * sans ce garde-fou, quelqu'un qui remettrait volontairement une ancienne
 * valeur se la verrait réécrire au déploiement suivant.
 *
 * Pour en ajouter un : une entrée de plus dans `RATTRAPAGES`, avec un nom qui
 * ne change plus jamais. Le script de déploiement n'a pas à être touché.
 *
 * Les rattrapages déjà passés sont retirés de la liste une fois appliqués en
 * production : ils visaient des données qui n'existent plus sous cette forme.
 * Leur nom reste dans la table `migrations`, ce qui suffit à ne jamais les
 * rejouer.
 */

import { internalMutation, type MutationCtx } from "./_generated/server";

const RATTRAPAGES: { nom: string; executer: (ctx: MutationCtx) => Promise<string> }[] = [
  {
    // La planche ne s'appelait pas « Gainage » dans le catalogue : faute de le
    // trouver, le gainage ordinaire a été noté en « Gainage latéral ». Les deux
    // ont le même MET et la même mesure, les calories ne bougent donc pas.
    nom: "gainage-lateral-en-gainage",
    async executer(ctx) {
      let touchees = 0;
      for (const seance of await ctx.db.query("seances").collect()) {
        if (!seance.exercices.some((e) => e.exerciceId === "gainage-lateral")) continue;
        await ctx.db.patch(seance._id, {
          exercices: seance.exercices.map((e) =>
            e.exerciceId === "gainage-lateral" ? { ...e, exerciceId: "planche", nom: "Gainage" } : e,
          ),
        });
        touchees += 1;
      }
      return `${touchees} séance(s)`;
    },
  },
];

export const appliquer = internalMutation({
  args: {},
  handler: async (ctx) => {
    const lignes: string[] = [];

    for (const rattrapage of RATTRAPAGES) {
      const deja = await ctx.db
        .query("migrations")
        .withIndex("by_nom", (q) => q.eq("nom", rattrapage.nom))
        .unique();
      if (deja) continue;

      const resume = await rattrapage.executer(ctx);
      await ctx.db.insert("migrations", {
        nom: rattrapage.nom,
        appliqueeLe: Date.now(),
      });
      lignes.push(`${rattrapage.nom} : ${resume}`);
    }

    return lignes.length > 0 ? lignes.join(" ; ") : "aucun rattrapage en attente";
  },
});
