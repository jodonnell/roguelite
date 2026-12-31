import { mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import { isCutting } from "@/src/sim/tricks"
import { isHeavy, middleOf, show } from "@/src/sim/tricks/around"
import { daze } from "@/src/sim/pairs/pair"
import { at, memoryOf, type Trick } from "./trick"

const INKY_STEPS = [300, 420, 420]
const BLOTS = [1, 2, 2]
const BLOT = { size: 40, speed: 17, lasts: 70, part: 0.8 }
const BLIND_STEPS = 45

export const inkOf = memoryOf("inkFingers", () => ({
  /** Until when there is ink on the hands. */
  until: 0,
}))

export const inkFingers: Trick = {
  step(run, level) {
    if (run.step >= inkOf(run).until || !isCutting(run)) return
    const { hero } = run
    show(run, "inkFingers", "flicks", middleOf(hero))
    const count = at(level, BLOTS)
    for (let i = 0; i < count; i += 1) {
      launch(run, {
        look: "blot",
        isFriendly: true,
        isLight: true,
        seeks: true,
        size: BLOT.size,
        damage: mightOf(run) * BLOT.part,
        gravity: 0,
        x: hero.x + hero.facing * 40,
        y: hero.y - hero.height / 2 + BLOT.size / 2,
        vx: hero.facing * BLOT.speed,
        vy: (i - (count - 1) / 2) * 6 - 1,
        lasts: BLOT.lasts,
      })
    }
  },
  hit(run, { foe, kind }, level) {
    if (level < 3 || kind !== "shot" || isHeavy(foe)) return
    const isInk = run.shots.some(
      ({ look, isFriendly, struck }) =>
        look === "blot" && isFriendly && struck.at(-1) === foe.id,
    )
    if (isInk) daze(foe, BLIND_STEPS)
  },
  hear(run, level) {
    const hasCast = run.events.some(
      (event) => event.type === "spell" && event.deed === "cast",
    )
    if (hasCast) inkOf(run).until = run.step + at(level, INKY_STEPS)
  },
}
