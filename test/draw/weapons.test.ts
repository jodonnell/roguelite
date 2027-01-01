import { describe, expect, it } from "vitest"
import { heroLooks } from "@/src/draw/heroes"
import { anatomyOf, tipOf } from "@/src/draw/heroes/figure"
import {
  aimOf,
  type HeroNumber,
  LONG_AGO,
  MOVES,
  placeOnWeapon,
  standingAs,
} from "@/src/draw/heroes/moves"
import { createPoser } from "@/src/draw/pose"
import { weaponLooks } from "@/src/draw/weapons"
import { armWith } from "@/src/draw/weapons/weapon"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { play } from "@/test/sim/play"
import { EMPTY, handsFor, wield } from "@/test/sim/weapons/wield"

const names = Object.keys(weapons) as WeaponName[]
const pairs = names.flatMap((weapon) =>
  handsFor(weapon).map((hero) => [weapon, hero] as const),
)
/** The lead around the glass is about this wide. */
const LEAD = 8

const follow = (weapon: WeaponName, hero: HeroName) => {
  const { arm } = heroes[hero].hand
  const glass = armWith(heroLooks[hero], weaponLooks[weapon], arm)
  const { scale, hip } = anatomyOf(glass)
  const moves = { ...MOVES, ...glass.moves }
  const run = wield(weapon, EMPTY, { hero })
  // A plain blow with it, as each blow of the hero's own differs from that.
  run.stats.ownAttack = null
  const poser = createPoser<HeroNumber>(standingAs(moves), ["weaponTurn"])
  let pose = standingAs(moves)
  return {
    run,
    glass,
    phase: () => swingPhase(run.hero, run.stats),
    /** Where a place on the weapon is from the feet, in the room's pixels. */
    placeOf: (along: number, aside = 0) => {
      const { x, y } = placeOnWeapon(pose, hip, along, aside)
      return { x: x * scale, y: y * scale }
    },
    tip: () => placeOnWeapon(pose, hip, tipOf(glass)).x * scale,
    step(keys: Partial<Input> = {}) {
      play(run, keys, 1)
      pose = poser(aimOf(run, LONG_AGO, moves))
    },
  }
}

describe.each(pairs)("the %s in the hands of the %s", (weapon, hero) => {
  it("is seen to be drawn back, and then is as far as it hits", () => {
    const { run, glass, phase, tip, step } = follow(weapon, hero)
    const { swings } = { ...MOVES, ...glass.moves }
    const { reach, isThrown, isLoose } = run.stats
    // It goes round by itself, and the hand only pushes it.
    if (isLoose) return
    // She only points, and swings nothing: `knacks.test.ts` looks at that.
    if (hero === "beekeeper") return
    for (let i = 0; i < 20; i += 1) step()
    for (let swing = 0; swing < swings.length; swing += 1) {
      step({ attack: true })
      const { windup } = blowStats(run.hero, run.stats)
      while (run.hero.moveSteps < windup - 1) step()
      const back = tip()
      while (phase() !== "active") step()
      const far = tip()
      expect.soft(back).toBeLessThan(far * 0.82)
      if (!isThrown) {
        expect.soft(far).toBeGreaterThan(reach * 0.9)
        expect.soft(far).toBeLessThan(reach * 1.2)
      }
      while (phase() || !run.hero.isGrounded || run.hero.thrown) step()
    }
  })

  it("goes as far up as it hits, if it can go up", () => {
    const { run, glass, phase, placeOf, step } = follow(weapon, hero)
    const { goesHigh, isThrown, reach } = run.stats
    if (!goesHigh || isThrown) return
    for (let i = 0; i < 20; i += 1) step()
    step({ attack: true, up: true })
    while (phase() !== "active") step()
    const { x, y } = placeOf(tipOf(glass))
    const highest = run.hero.height / 2 + reach
    expect(Math.abs(x)).toBeLessThan(46)
    expect(-y).toBeGreaterThan(highest * 0.9)
    expect(-y).toBeLessThan(highest * 1.1)
  })

  it("points down in a plunge, to just under the feet", () => {
    const { run, placeOf, glass, step } = follow(weapon, hero)
    run.hero.y -= 260
    run.hero.isGrounded = false
    step()
    step({ down: true, attack: true })
    for (let i = 0; i < 9; i += 1) step()
    expect(run.hero.move).toBe("plunge")
    const { x, y } = placeOf(tipOf(glass))
    expect(Math.abs(x)).toBeLessThan(30)
    expect(y).toBeGreaterThan(10)
    expect(y).toBeLessThan(50)
  })

  it("lies on the ground when its hero has fallen, and not in it", () => {
    const { run, glass, placeOf, step } = follow(weapon, hero)
    run.ending = "fallen"
    for (let i = 0; i < 100; i += 1) step()
    const scale = glass.weaponScale ?? 1
    const lowest = Math.max(
      ...glass.weapon.flatMap(({ points }) =>
        points.flatMap((along, i) =>
          i % 2 ? [] : [placeOf(along * scale, points[i + 1] * scale).y],
        ),
      ),
    )
    expect(Math.abs(lowest)).toBeLessThan(LEAD)
  })
})

it("is seen to go up with the bellguard's own attack as well", () => {
  const { run, glass, phase, placeOf, step } = follow("sloth", "bellguard")
  run.stats.ownAttack = "bellguard"
  for (let i = 0; i < 20; i += 1) step()
  step({ attack: true, up: true })
  while (phase() !== "active") step()
  expect(-placeOf(tipOf(glass)).y).toBeGreaterThan(run.hero.height)
})
