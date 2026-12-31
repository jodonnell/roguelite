import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, hasFind, heroMiddle, hit, mightOf, save, tell } from "./harm"
import { isKnackUsed } from "./knackUse"

/** What is kept of each blow, and how many plain ones there is room for. */
const KEPT = 0.5
const MOST = 6
/** With less than this in it, it stays shut. */
const LEAST = 0.4
const REACH = 340

/** How full the jar is, counted in plain blows. */
const fullness = (run: Run) => (run.finds.saved.jamJarEcho ?? 0) / mightOf(run)

/** Lets all of it out, if there is anybody to hear it. */
const letOut = (run: Run) => {
  const from = heroMiddle(run)
  const near = foesNear(run, from, REACH)
  if (near.length === 0 || fullness(run) < LEAST) return
  const all = run.finds.saved.jamJarEcho ?? 0
  run.finds.saved.jamJarEcho = 0
  tell(run, "jamJarEcho", from, REACH)
  for (const foe of near) hit(run, foe, all, from.x)
}

export const jamJarEcho: Find = {
  name: "Echo in a Jam Jar",
  line: "It repeats everything, everything, all at once.",
  does: "Half of every blow is kept in the jar. Use your knack, and all of it comes out again at once, on everybody around you.",
  theme: "spells",
  on: {
    foeHit(run, { damage }, isOwn) {
      if (!isOwn) return
      const room = Math.max(0, MOST - fullness(run)) * mightOf(run)
      save(run, "jamJarEcho", Math.min(room, damage * KEPT))
    },
    knack(run, event) {
      if (isKnackUsed(event)) letOut(run)
    },
    spell(run, { deed }) {
      if (deed === "cast" && hasFind(run, "librariansShush")) letOut(run)
    },
  },
  count: (run) => Math.round(fullness(run)),
}
