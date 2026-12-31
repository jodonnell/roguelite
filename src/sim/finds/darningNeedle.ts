import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { carriedOn, goAlong, isLoose, thingsOf } from "./crowd"
import type { Find } from "./find"
import { nip, putThing, tell } from "./harm"

/** A stitch holds for so long after the last blow. */
export const STITCH_STEPS = 420
/** What the others feel of what one of them does. */
const SHARE = 0.5
/** A blow at many of them at once is felt by each only once. */
const FEELS_AGAIN = 6
/** The thread pulls the others in so fast, but not into each other. */
const TUG = 17
const TUG_STEPS = 9
const SLACK = 130

const sew = (run: Run, foe: Foe) => {
  const stitch = thingsOf(run, "darningNeedle").find(
    (one) => one.foe === foe.id,
  )
  if (stitch) {
    stitch.lasts = stitch.age + STITCH_STEPS
    return
  }
  const place = { x: foe.x, y: foe.y - foe.height / 2 }
  putThing(run, {
    find: "darningNeedle",
    ...place,
    foe: foe.id,
    lasts: STITCH_STEPS,
  })
  tell(run, "darningNeedle", place, 30)
}

const tug = (foe: Foe, toX: number) => {
  const away = toX - foe.x
  if (!isLoose(foe) || Math.abs(away) < SLACK) return
  foe.vx = Math.sign(away) * TUG
  foe.stunSteps = Math.max(foe.stunSteps, TUG_STEPS)
}

/** Fire runs along the thread, and goes out on all of them at once. */
const passFire = (run: Run) => {
  const sewn = thingsOf(run, "darningNeedle").map(({ foe }) => foe)
  const { burning } = run.finds
  const fires = burning.filter(({ foe }) => sewn.includes(foe))
  const steps = Math.max(0, ...fires.map((one) => one.steps))
  if (steps === 0) return
  for (const id of sewn) {
    if (id === null || burning.some(({ foe }) => foe === id)) continue
    if (foeWith(run, id)) burning.push({ foe: id, steps })
  }
}

export const darningNeedle: Find = {
  name: "Great-Aunt's Darning Needle",
  line: "She mended everything, whether it liked it or not.",
  does: "Enemies you hit are sewn together.",
  more: "Hurt one, and you hurt them all.",
  theme: "crowds",
  on: {
    foeHit(run, { foe: id, x, y, damage }, isOwn) {
      const foe = foeWith(run, id)
      if (isOwn && foe) sew(run, foe)
      const stitches = thingsOf(run, "darningNeedle")
      // Whoever fell by this blow is still sewn to the others.
      if (stitches.length < 2 || !stitches.some((one) => one.foe === id)) return
      if (isOwn) tell(run, "darningNeedle", { x, y }, 0)
      for (const stitch of stitches) {
        const other = foeWith(run, stitch.foe)
        if (!other || other.id === id) continue
        if (stitch.age - (stitch.since ?? -FEELS_AGAIN) < FEELS_AGAIN) continue
        stitch.since = stitch.age
        if (isOwn) tug(other, x)
        nip(run, other, carriedOn(run, damage * SHARE), x)
      }
    },
  },
  step: passFire,
  move(run, stitch) {
    // Until the next step it is still known who has fallen.
    if (!goAlong(run, stitch)) {
      stitch.lasts = Math.min(stitch.lasts, stitch.age + 1)
    }
  },
}
