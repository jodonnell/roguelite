import { middleOf } from "@/src/sim/body"
import { foeWith } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import { tellCraft, type Way } from "./way"

/*
 * The woodpecker bores a hole into whoever it goes on pecking. Once it is through, each
 * peck there is as good as one from behind. Left alone for a while, the hole closes.
 */

type Hole = Readonly<{ foe: number; pecks: number; since: number }>
export type WoodpeckerCraft = {
  of: "woodpecker"
  holes: readonly Hole[]
}

/** With so many pecks it is through. */
const THROUGH = 5
/** A hole closes so long after the last of them. */
const CLOSES_STEPS = 75

/** Whether there is a hole in it, and so no front that is any use. */
export const isBored = ({ craft }: Pick<Hero, "craft">, foe: number) =>
  craft?.of === "woodpecker" &&
  craft.holes.some((hole) => hole.foe === foe && hole.pecks >= THROUGH)

export const woodpecker: Way<WoodpeckerCraft> = {
  create: () => ({ of: "woodpecker", holes: [] }),
  hit(state, run, { foe, kind }) {
    if (kind !== "swing" && kind !== "plunge") return
    const was = state.holes.find((hole) => hole.foe === foe.id)
    const pecks = Math.min(THROUGH, (was?.pecks ?? 0) + 1)
    state.holes = [
      ...state.holes.filter((hole) => hole !== was),
      { foe: foe.id, pecks, since: run.step },
    ]
    const isNew = pecks === THROUGH && was?.pecks !== THROUGH
    const what = isNew ? "through" : pecks < THROUGH ? "bores" : null
    if (!what) return
    tellCraft(run, "woodpecker", what, middleOf(foe), {
      force: pecks / THROUGH,
      reach: foe.width / 2,
    })
  },
  step(state, run) {
    state.holes = state.holes.filter(
      ({ foe, since }) => run.step - since < CLOSES_STEPS && foeWith(run, foe),
    )
  },
  enteredRoom(state) {
    state.holes = []
  },
}
