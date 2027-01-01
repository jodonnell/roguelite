import { expect, it } from "vitest"
import { createFoe } from "@/src/sim/stepFoes"
import { CELL } from "@/src/sim/grid"
import type { FurnitureName } from "@/src/sim/furniture"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createKnack } from "@/src/sim/knack"
import type { Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import { ledgeOf, pieceOf, roomWith } from "../furniture/roomWith"
import { play, playUntil } from "../play"

/** Knacks among furniture, which holds the hero and can be struck. */

const HEIGHT = 30

/** High over a piece that holds whoever comes down on it. */
const over = (kind: FurnitureName, hero: HeroName): Run => {
  const run = roomWith(kind, { [HEIGHT - 2]: "1" }, HEIGHT)
  run.stats = { ...heroes[hero].stats }
  run.ringer = { ...run.ringer, hero }
  run.hero.knack = createKnack(hero, run.stats)
  const { left, right, y } = ledgeOf(run)
  Object.assign(run.hero, { x: (left + right) / 2, y: y - 9 * CELL, vy: 0 })
  return run
}
const toldOf = (events: Run["events"]) =>
  events.flatMap((one) => (one.type === "knack" ? [one.what] : []))

it("the bell dongs on furniture too, and stuns who stands next to it", () => {
  const run = over("jelly", "bellguard")
  const { y } = ledgeOf(run)
  const foe = createFoe("candleback", 1, run.hero.x + CELL, y + CELL)
  run.rooms[run.at].foes = [foe]
  const events = play(run, { spell: true }, 90, () => foe.stunSteps > 0)
  expect(toldOf(events)).toContain("dong")
  expect(foe.stunSteps).toBeGreaterThan(0)
})

it("grandmother's plunge onto furniture hems, as one onto the floor does", () => {
  const run = over("bellows", "grandmother")
  const yarn = run.hero.knack as Yarn
  play(run, { down: true, attack: true }, 1)
  playUntil(run, () => yarn.hemSteps > 0, { down: true }, 90)
})

it("the millstone thumps on furniture", () => {
  const run = over("jelly", "miller")
  const at = run.hero.y
  run.hero.y = pieceOf(run).homeY
  run.hero.x -= 9 * CELL
  run.hero.isGrounded = true
  play(run, { spell: true }, 240)
  const { left, right } = ledgeOf(run)
  Object.assign(run.hero, { x: (left + right) / 2, y: at })
  Object.assign(run.hero, { vx: 0, vy: 0, isGrounded: false })
  const events = play(run, { spell: true }, 60)
  expect(toldOf(events)).toContain("thump")
})
