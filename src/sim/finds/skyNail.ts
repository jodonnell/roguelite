import { refresh } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { heroMiddle, putThing, setTally, tallyOf, tell } from "./harm"

/** Each hit in the air holds the hero up for so long. */
export const NAIL_HOLDS = 26

const nailOf = ({ finds }: Run) =>
  finds.things.find(({ find }) => find === "skyNail")

/** The hero has hit something in the air: until it lands, each further hit is a crit. */
const hangUp = (run: Run, steps: number) => {
  const { hero, stats } = run
  setTally(run, "skyNail", Math.max(tallyOf(run, "skyNail"), steps))
  refresh(hero, stats)
  if (nailOf(run)) return
  const place = heroMiddle(run)
  tell(run, "skyNail", place, 0)
  putThing(run, { find: "skyNail", ...place, lasts: Infinity })
}

export const skyNail: Find = {
  name: "A Nail in the Sky",
  line: "Somebody wanted to hang a picture there.",
  does: "Hits in the air hold you up.",
  more: "Until you land, further hits do double damage.",
  theme: "crits",
  on: {
    foeHit(run, _, isOwn) {
      if (isOwn && !run.hero.isGrounded) hangUp(run, NAIL_HOLDS)
    },
    // That throws it up already.
    bounce: (run) => hangUp(run, 0),
  },
  step(run) {
    const { hero, stats, finds } = run
    const nail = nailOf(run)
    if (!nail) return
    if (hero.isGrounded || hero.move === "hurt") {
      nail.lasts = 0
      setTally(run, "skyNail", 0)
      return
    }
    finds.crit.isSure = true
    const left = tallyOf(run, "skyNail")
    if (left === 0) return
    setTally(run, "skyNail", left - 1)
    const isFree = hero.move === "free" || hero.move === "swing"
    if (!isFree || hero.held.down || hero.cling !== 0) return
    // As much as gravity takes away again in the next step.
    hero.vy = Math.min(hero.vy, -stats.gravity)
  },
  move(run, nail) {
    if (nail.lasts === 0) return
    Object.assign(nail, heroMiddle(run))
  },
}
