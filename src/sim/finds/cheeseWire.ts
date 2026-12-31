import { boxesOf } from "@/src/sim/stepFoes"
import { middleOf } from "@/src/sim/body"
import { crosses } from "@/src/sim/heroes/knacks/yarn/thread"
import { isFirstNearer } from "@/src/sim/heroes/knacks/yarn/tug"
import { handOf, isSewn, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { mightOf, nip, type Place, putThing, tell } from "./harm"

/** What it takes at once, and for so long it then takes nothing from the same foe. */
const CUT = 0.6
const CUT_RESTS = 18
/** As far as each cut is seen. */
const GLEAM = 36

/** All stretches of the thread, as it is seen. */
const stretchesOf = (run: Run, yarn: Yarn): (readonly [Place, Place])[] => {
  const { knots } = yarn
  const end = isFirstNearer(run, yarn) ? knots[0] : knots.at(-1)
  if (!end) return []
  return [
    [handOf(run), end],
    ...knots.slice(1).map((knot, i) => [knots[i], knot] as const),
  ]
}

/** Where a line passes nearest to a place. */
const nearestOn = (from: Place, to: Place, { x, y }: Place): Place => {
  const [wide, high] = [to.x - from.x, to.y - from.y]
  const long = Math.max(1, wide * wide + high * high)
  const part = ((x - from.x) * wide + (y - from.y) * high) / long
  const on = Math.max(0, Math.min(1, part))
  return { x: from.x + wide * on, y: from.y + high * on }
}

export const cheeseWire: Find = {
  name: "A Length of Cheese Wire",
  line: "The old goat never stood a chance. Nor did the board.",
  does: "Your thread cuts every enemy it touches.",
  more: "Your needle goes through them all, to the wall.",
  theme: "thorns",
  hero: "grandmother",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "grandmother" || knack.knots.length === 0) return
    const stretches = stretchesOf(run, knack)
    const isCut = (id: number) =>
      run.finds.things.some(
        ({ find, foe }) => find === "cheeseWire" && foe === id,
      )
    // What a foe falls apart into isn't cut in the same step.
    const uncut = run.rooms[run.at].foes.filter(
      (foe) => !isSewn(knack, foe) && !isCut(foe.id),
    )
    for (const foe of uncut) {
      const by = stretches.find(([from, to]) =>
        boxesOf(foe).some((box) => crosses(from, to, box)),
      )
      if (!by) continue
      const at = nearestOn(...by, middleOf(foe))
      const { x, y } = at
      // It is there as long as it doesn't cut the same foe again.
      putThing(run, {
        find: "cheeseWire",
        x,
        y,
        lasts: CUT_RESTS,
        foe: foe.id,
      })
      tell(run, "cheeseWire", at, GLEAM)
      nip(run, foe, mightOf(run) * CUT, run.hero.x, { isSure: true })
    }
  },
}
