import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { type FoeName, foes } from "@/src/sim/foes"
import { isHuntedHere, isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"

/** By this much they come and go in a second. */
const FADE = 2.5

/**
 * Whose bars are shown. Those that have fallen keep theirs until the fight is over, but
 * whoever comes new has one at once, also right after another fight.
 */
export const barsFor = (
  shown: readonly FoeName[],
  here: readonly Pick<Foe, "kind">[],
): readonly FoeName[] =>
  here.length > shown.length || here.some(({ kind }) => !shown.includes(kind))
    ? here.map(({ kind }) => kind)
    : shown

/** Who has a bar, and how plainly it is seen. */
export const createLordBars = () => {
  let names: readonly FoeName[] = []
  let alpha = 0
  return {
    draw(run: Run, seconds: number) {
      const here = run.rooms[run.at].foes.filter(
        (foe) =>
          (foes[foe.kind] as FoeKind).isBoss ||
          // One that lets the hero go by is nobody to fight.
          (isHunter(foe) && isHuntedHere(run)),
      )
      // Whoever is on the way home has nothing to do with it any more.
      const isOn = here.length > 0 && run.ending !== "home"
      // The last ones have gone from the screen, and with them their names.
      if (alpha === 0) names = []
      names = barsFor(names, here)
      const change = (isOn ? FADE : -FADE) * seconds
      alpha = Math.max(0, Math.min(1, alpha + change))
      return { here, names, alpha }
    },
    /** Takes them away at once. */
    clear() {
      names = []
      alpha = 0
    },
  }
}
