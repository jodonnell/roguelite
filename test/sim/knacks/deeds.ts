import { expect } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { createCloud } from "@/src/sim/flour"
import type { HeroName } from "@/src/sim/heroes"
import { sew } from "@/src/sim/heroes/knacks/yarn/yarn"
import { hurtFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { throwTrinket } from "@/src/sim/trinkets/fly"
import { play, playUntil } from "../play"
import { knackIn, put } from "./arena"
export { knacksIn as whatOf } from "../look"
import { knacksIn } from "../look"

/* What each hero does to foes with its knack, for the tests of what comes of it. */

/** Something flies at the hero, and gets there in the next step. */
export const shoot = (run: Run) => {
  const { x, y } = run.hero
  const at = { x: x + 10, y: y - 40, vx: -10, vy: 0 }
  launch(run, { look: "blot", size: 30, damage: 9, gravity: 0, ...at })
}

export const sewn = (run: Run, ...foes: Foe[]) => {
  const yarn = knackIn(run, "grandmother")
  for (const foe of foes) {
    sew(run, yarn, { x: foe.x, y: foe.y - foe.height / 2 }, foe.id)
  }
  return yarn
}
/** An open flower right where a foe stands. */
export const plantAt = (run: Run, { x, y }: Pick<Foe, "x" | "y">) => {
  const { flowers } = knackIn(run, "foxglove")
  flowers.push({
    id: flowers.length + 1,
    x,
    y,
    upX: 0,
    upY: -1,
    steps: 0,
    isOpen: true,
    foe: null,
    holdSteps: 0,
    holdX: 0,
    holdY: 0,
  })
}

/** What each hero can do to a foe that is near, and stands on the floor. */
export const DEEDS: Readonly<
  Record<string, readonly [HeroName, (run: Run, foe: Foe) => unknown]>
> = {
  "the ring of the bell": [
    "bellguard",
    (run) => {
      run.hero.safeSteps = 0
      shoot(run)
      expect(knacksIn(play(run, { spell: true }, 1))).toContain("ring")
      run.hero.safeSteps = 1e6
    },
  ],
  "a mighty blow": [
    "bellguard",
    (run, foe) => {
      Object.assign(knackIn(run, "bellguard"), { tolls: 3, tollSteps: 99 })
      hurtFoe(run, foe, 10, 1, { kind: "swing" })
    },
  ],
  "the clapper": [
    "magpie",
    (run, foe) => {
      const way = foe.x < run.hero.x ? -1 : 1
      throwTrinket(
        run,
        knackIn(run, "magpie"),
        "bell",
        { throws: 1, isHot: false },
        { x: way, y: 0 },
      )
    },
  ],
  theft: [
    "magpie",
    (run) => {
      // It is called so if the foe was about to strike.
      const done = knacksIn(play(run, { spell: true }, 14))
      expect(done.includes("stole") || done.includes("snatched")).toBe(true)
    },
  ],
  "the needle and a tug": [
    "grandmother",
    (run) => {
      play(run, { spell: true }, 1)
      const isSewn = () => knackIn(run, "grandmother").knots.length > 0
      playUntil(run, () => isSewn() && run.freeze === 0)
      expect(knacksIn(play(run, { spell: true }, 1))).toContain("tug")
    },
  ],
  "a tug at two": [
    "grandmother",
    (run, foe) => {
      sewn(run, foe, put(run, "candleback", -4))
      expect(knacksIn(play(run, { spell: true }, 1))).toContain("tug")
    },
  ],
  "the burst of a door": [
    "doorward",
    (run, foe) => {
      const { x } = run.hero
      play(run, { spell: true }, 1)
      const { door } = knackIn(run, "doorward")
      if (door) door.x = foe.x - (foe.x < x ? -1 : 1) * 100
      play(run, {}, 1)
      run.hero.spellRest = 0
      expect(knacksIn(play(run, { spell: true }, 1))).toContain("burst 0")
    },
  ],
  "a foe that bees fling": [
    "beekeeper",
    (run, foe) => {
      const way = foe.x < run.hero.x ? -1 : 1
      const flung = put(run, "candleback", 0, 0.5)
      flung.x = foe.x - way * 130
      knackIn(run, "beekeeper").flung = {
        foe: flung.id,
        steps: 0,
        vx: way * 30,
        vy: 0,
        highest: 0,
        damage: 10,
        struck: [flung.id],
      }
    },
  ],
  "an open foxglove": ["foxglove", plantAt],
  "a boom": [
    "miller",
    (run, { x, y }) => {
      const cloud = createCloud(1, { x, y: y - 40, vx: 0, vy: 0 })
      cloud.reach = cloud.fullReach
      cloud.fuse = 1
      knackIn(run, "miller").clouds.push(cloud)
    },
  ],
}
