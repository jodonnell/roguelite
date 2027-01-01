import { createHero } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

/* One open hall for what is hidden, and heroes that answer it with the keys alone. */

const row = (start: string, floor = "") => `${start}${floor.padEnd(62, ".")}#`
const HALL = [
  "#".repeat(64),
  ...Array.from({ length: 11 }, () => row("#")),
  row("L"),
  row("L"),
  row("L", "...@"),
  ...Array.from({ length: 3 }, () => "#".repeat(64)),
].join("\n")

/** A run in that hall, by this hero with its own stats and knack. */
export const openHall = (
  hero: HeroName,
  options: Parameters<typeof runIn>[1] = {},
): Run => {
  const run = runIn(HALL, {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
    ...options,
  })
  const { x, y } = run.hero
  run.hero = createHero(x, y, run.stats, createKnack(hero, run.stats))
  run.hero.isGrounded = true
  return run
}

/** Walks there with nothing but the keys, and stands still. Who is heavy goes back a bit. */
export const walkTo = (
  run: Run,
  x: number,
  more: Partial<Input> = {},
): Run["events"] => {
  const events: Run["events"] = []
  for (let i = 0; i < 4; i += 1) {
    const near = run.stats.speed * (i === 0 ? 3 : 1)
    const keys = { right: run.hero.x < x, left: run.hero.x > x, ...more }
    events.push(
      ...playUntil(run, ({ hero }) => Math.abs(hero.x - x) <= near, keys, 1500),
      ...playUntil(
        run,
        ({ hero }) => Math.abs(hero.vx) < 0.5 && hero.isGrounded,
      ),
    )
  }
  return events
}

/** Presses these, lets go, and waits to see what comes of it. */
export const press = (run: Run, keys: Partial<Input>, steps = 50) => [
  ...play(run, keys, 2),
  ...play(run, {}, steps),
]

/** Walks to its left or right, and looks at it. */
export const goBeside = (run: Run, x: number, side: 1 | -1, by = 62) => {
  walkTo(run, x + side * by)
  play(run, side > 0 ? { left: true } : { right: true }, 1)
  play(run, {}, 12)
}
