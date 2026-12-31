import { expect, it } from "vitest"
import { heroLooks } from "@/src/draw/heroes"
import { anatomyOf } from "@/src/draw/heroes/figure"
import { aimOf, LONG_AGO, MOVES, placeOnWeapon } from "@/src/draw/heroes/moves"
import { heroes } from "@/src/sim/heroes"
import { stoneAt } from "@/src/sim/stone"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"

const HALL = `
################################
${"#..............................#\n".repeat(8)}#......@.......................#
################################
`
/** What looks solid may be so far from where it hits. */
const OUTSIDE = 20
/** From his hand to the middle of the stone, as it is drawn. */
const STICK = 122
const HIP = 30

const turningOf = ({ hero }: Run) =>
  hero.move === "knack" && hero.knack?.of === "miller"
    ? hero.knack.turning
    : null

it("shows the turning stone where it hits, also as it drags him along", () => {
  const { miller } = heroLooks
  const { scale } = anatomyOf(miller)
  const run = runIn(HALL, {
    heir: { name: "Oda", hero: "miller", quirk: "storyteller" },
    stats: { ...heroes.miller.stats },
  })
  let farthest = 0
  let checked = 0
  for (let i = 0; i < 320; i += 1) {
    play(run, { attack: i < 220, right: true, jump: i > 90 && i < 100 }, 1)
    const turning = turningOf(run)
    // Over the ground it is drawn shorter, just as the rules have it.
    if (!turning || Math.sin(turning.angle) > 0.3) continue
    const { pose } = aimOf(run, LONG_AGO, { ...MOVES, ...miller.moves })
    const drawn = placeOnWeapon(pose, HIP, STICK)
    const { hero } = run
    const { stone } = stoneAt(hero, turning.angle)
    const x = hero.x + hero.facing * drawn.x * scale - stone.x
    const y = hero.y + drawn.y * scale - stone.y
    farthest = Math.max(farthest, Math.hypot(x, y))
    checked += 1
  }
  expect(turningOf(run)).toBeNull()
  expect(checked).toBeGreaterThan(100)
  expect(farthest).toBeLessThan(OUTSIDE)
})
