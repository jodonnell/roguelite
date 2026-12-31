import type { Find } from "./find"
import { foeOf, forceOf, hit, putThing, tell } from "./harm"

const LATER_STEPS = 24
const LEFT = 0.4

export const jamJarEcho: Find = {
  name: "Echo in a Jam Jar",
  line: "It repeats everything, everything, only not as loud.",
  does: "Whatever you hit is hit again a moment later, not quite half as hard.",
  on: {
    foeHit(run, { x, y, foe, damage }, isOwn) {
      if (!isOwn) return
      const echoing = forceOf(run, foe, damage) * LEFT
      // The jar has only one echo in it for each foe, which gets louder.
      const same = run.finds.things.find(
        (thing) => thing.find === "jamJarEcho" && thing.foe === foe,
      )
      if (same) {
        same.damage += echoing
        return
      }
      putThing(run, {
        find: "jamJarEcho",
        x,
        y,
        foe,
        damage: echoing,
        lasts: LATER_STEPS,
      })
    },
  },
  move(run, echo) {
    const foe = foeOf(run, echo.foe)
    if (!foe) return
    echo.x = foe.x
    echo.y = foe.y - foe.height / 2
    if (echo.age < LATER_STEPS) return
    tell(run, "jamJarEcho", echo, 70)
    hit(run, foe, echo.damage, run.hero.x)
  },
}
