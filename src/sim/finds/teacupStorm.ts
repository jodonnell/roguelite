import { boxOf, middleOf, overlaps } from "@/src/sim/body"
import { stingFoe } from "@/src/sim/hurt"
import { boxesOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import type { Find } from "./find"
import { rest, isRested, tell, heroMiddle, tallyOf, setTally } from "./harm"
import { setTask, tell as tellBee } from "@/src/sim/heroes/knacks/bees/bee"

/** How the bees fly while it lasts is in the knack of the beekeeper. */
export const STORM_STEPS = 80
const STINGS_EVERY = 8
/** Each time, against what a bee does as it stings a foe. */
const PART = 0.55
/** They have to be out there first. */
const RISES = 8

export const teacupStorm: Find = {
  name: "Storm in a Teacup",
  line: "Somebody forgot to say when.",
  does: "Bees you call home become a storm.",
  more: "Then they are dizzy, so pick them up.",
  theme: "thorns",
  hero: "beekeeper",
  on: {
    knack(run, { what }) {
      const { knack } = run.hero
      const areHome = what === "whistle" || what === "swoop"
      if (!areHome || knack?.of !== "beekeeper") return
      if (tallyOf(run, "teacupStorm") > 0) return
      if (!knack.bees.some(({ task }) => task === "home")) return
      setTally(run, "teacupStorm", STORM_STEPS)
      tell(run, "teacupStorm", heroMiddle(run), 170)
    },
  },
  enter: (run) => setTally(run, "teacupStorm", 0),
  step(run) {
    const { knack } = run.hero
    const left = tallyOf(run, "teacupStorm")
    if (left === 0 || knack?.of !== "beekeeper" || run.freeze > 0) return
    setTally(run, "teacupStorm", left - 1)
    const home = knack.bees.filter(({ task }) => task === "home")
    if (left === 1) {
      home.forEach((bee, i) => {
        setTask(bee, "down")
        // To both sides of her, some farther than others.
        bee.vx = (i % 2 ? -1 : 1) * (5 + i)
        bee.vy = -9
      })
      return
    }
    if (left > STORM_STEPS - RISES) return
    for (const bee of home) cutShots(run, boxOf(bee))
    if (!isRested(run, "teacupStorm")) return
    let hasStung = false
    for (const foe of run.rooms[run.at].foes) {
      const on = home.filter((bee) =>
        boxesOf(foe).some((box) => overlaps(box, boxOf(bee))),
      )
      if (on.length === 0) continue
      stingFoe(run, foe, run.stats.beeDamage * PART * on.length)
      tellBee(run, "sting", middleOf(on[0]))
      hasStung = true
    }
    if (hasStung) rest(run, "teacupStorm", STINGS_EVERY)
  },
}
