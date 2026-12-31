import { expect, it } from "vitest"
import { heroLooks } from "@/src/draw/heroes"
import { anatomyOf, tipOf } from "@/src/draw/heroes/figure"
import { aimOf, LONG_AGO, MOVES, placeOnWeapon } from "@/src/draw/heroes/moves"
import { weaponLooks } from "@/src/draw/weapons"
import { armWith } from "@/src/draw/weapons/weapon"
import { heroes } from "@/src/sim/heroes"
import { isFreeToHold, stoneAt } from "@/src/sim/stone"
import type { Run } from "@/src/sim/state"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { play, runIn } from "@/test/sim/play"
import { EMPTY, wield } from "@/test/sim/weapons/wield"

const names = Object.keys(weapons) as WeaponName[]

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
    const { stone } = stoneAt(hero, turning)
    const x = hero.x + hero.facing * drawn.x * scale - stone.x
    const y = hero.y + drawn.y * scale - stone.y
    farthest = Math.max(farthest, Math.hypot(x, y))
    checked += 1
  }
  expect(turningOf(run)).toBeNull()
  expect(checked).toBeGreaterThan(100)
  expect(farthest).toBeLessThan(OUTSIDE)
})

it.each(names)("shows the turning %s where it hits", (weapon) => {
  const { arm } = heroes.miller.hand
  const glass = armWith(heroLooks.miller, weaponLooks[weapon], arm)
  const { scale, hip } = anatomyOf(glass)
  const run = wield(weapon, EMPTY, { hero: "miller" })
  const key = isFreeToHold(run.stats) ? "attack" : "spell"
  let farthest = 0
  let checked = 0
  for (let i = 0; i < 200; i += 1) {
    play(run, { [key]: true }, 1)
    const turning = turningOf(run)
    if (!turning || Math.sin(turning.angle) > 0) continue
    const { pose } = aimOf(run, LONG_AGO, { ...MOVES, ...glass.moves })
    const tip = placeOnWeapon(pose, hip, tipOf(glass))
    const { hand, stone, edge } = stoneAt(run.hero, turning)
    const long = Math.hypot(stone.x - hand.x, stone.y - hand.y)
    const end = (long + edge) / long
    const x = run.hero.x + tip.x * scale - hand.x
    const y = run.hero.y + tip.y * scale - hand.y
    const awayX = x - (stone.x - hand.x) * end
    const awayY = y - (stone.y - hand.y) * end
    farthest = Math.max(farthest, Math.hypot(awayX, awayY))
    checked += 1
  }
  expect(checked).toBeGreaterThan(40)
  expect(farthest).toBeLessThan(OUTSIDE)
})
