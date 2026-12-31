import { foesNear, hit, mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import { middleOf, show } from "@/src/sim/tricks/around"
import { at, isByKnack, memoryOf, type Trick } from "./trick"

/** For so long after the knack it still bursts. */
const RIPE_STEPS = 240
/** From its fall until it bursts. */
export const SWELLS_STEPS = 12
const REACHES = [170, 230, 230]
const DAMAGE = 1.6
const SEEDS = { count: 4, size: 30, speed: 15, lasts: 50, part: 0.7 }

export const ripeOf = memoryOf("overripe", () => ({
  /** Until when each foe is ripe, by number. */
  ripe: {} as Record<number, number>,
  bursts: [] as { x: number; y: number; age: number; foe: number }[],
}))

export const overripe: Trick = {
  hit(run, blow) {
    if (!isByKnack(blow)) return
    const { ripe } = ripeOf(run)
    const { id } = blow.foe
    if ((ripe[id] ?? -1) < run.step) {
      show(run, "overripe", "ripens", middleOf(blow.foe), blow.foe.width)
    }
    ripe[id] = run.step + RIPE_STEPS
  },
  felled(run, foe) {
    const { ripe, bursts } = ripeOf(run)
    if ((ripe[foe.id] ?? -1) < run.step) return
    bursts.push({ ...middleOf(foe), age: 0, foe: foe.id })
  },
  step(run, level) {
    const memory = ripeOf(run)
    if (run.events.some(({ type }) => type === "room")) {
      Object.assign(memory, { ripe: {}, bursts: [] })
    }
    for (const burst of memory.bursts) {
      burst.age += 1
      if (burst.age < SWELLS_STEPS) continue
      memory.bursts = memory.bursts.filter((other) => other !== burst)
      const reach = at(level, REACHES)
      show(run, "overripe", "bursts", burst, reach)
      const met = foesNear(run, burst, reach)
      if (level > 1) {
        for (const { id } of met) memory.ripe[id] = run.step + RIPE_STEPS
      }
      for (const foe of met) hit(run, foe, mightOf(run) * DAMAGE, burst.x)
      if (level < 3 || run.rooms[run.at].foes.length === 0) continue
      for (let i = 0; i < SEEDS.count; i += 1) {
        const turn = (i / SEEDS.count) * Math.PI * 2 + Math.PI / 4
        launch(run, {
          look: "spark",
          isFriendly: true,
          isLight: true,
          seeks: true,
          size: SEEDS.size,
          damage: mightOf(run) * SEEDS.part,
          gravity: 0,
          x: burst.x,
          y: burst.y,
          vx: Math.cos(turn) * SEEDS.speed,
          vy: Math.sin(turn) * SEEDS.speed,
          lasts: SEEDS.lasts,
        })
      }
    }
  },
}
