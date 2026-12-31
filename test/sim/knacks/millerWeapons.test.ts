import { describe, expect, it } from "vitest"
import { HANDFULS } from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { heftOf } from "@/src/sim/stone"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "@/test/sim/weapons/wield"

const names = Object.keys(weapons) as WeaponName[]
/** With these, to hold the attack means something else already. */
const HELD: readonly WeaponName[] = [
  "chandelier",
  "clapper",
  "pretzel",
  "steeple",
  "woodpecker",
]

const armed = (weapon: WeaponName, picture = EMPTY) =>
  wield(weapon, picture, { hero: "miller" })
const knackOf = ({ hero }: Run): MillerKnack => {
  if (hero.knack?.of !== "miller") throw new Error("This is no miller")
  return hero.knack
}
const isTurning = (run: Run) =>
  run.hero.move === "knack" && knackOf(run).turning !== null
const keyFor = (weapon: WeaponName): Partial<Input> =>
  HELD.includes(weapon) ? { spell: true } : { attack: true }

describe.each(names)("the miller with the %s", (weapon) => {
  it("turns it for as long as the key is held", () => {
    const run = armed(weapon)
    playUntil(run, isTurning, keyFor(weapon), 80)
    play(run, keyFor(weapon), 100)
    expect(isTurning(run)).toBe(true)
    playUntil(run, ({ hero }) => hero.move === "free")
  })

  it("hits as hard with it once it is heavy as he does himself", () => {
    const run = armed(weapon, HALL)
    apart(run, 900)
    playUntil(run, isTurning, keyFor(weapon), 80)
    playUntil(run, () => heftOf(knackOf(run).turning) === 1, keyFor(weapon))
    // Within reach of all of them.
    apart(run, 45)
    play(run, keyFor(weapon), 40)
    expect(lostBy(run)).toBeGreaterThan(5)
  })

  it("throws booms that are as strong as ever", () => {
    const run = armed(weapon, HALL)
    apart(run, 120)
    play(run, { spell: true }, 1)
    play(run, {}, 24)
    for (const cloud of knackOf(run).clouds) cloud.fuse = 3
    play(run, {}, 12)
    expect(lostBy(run)).toBeGreaterThan(5)
  })
})

it("lights flour with a pretzel that flies through it", () => {
  const run = armed("pretzel")
  play(run, { spell: true }, 1)
  play(run, {}, 30)
  play(run, { attack: true }, 1)
  const events = play(run, {}, 60)
  expect(events.some((e) => e.type === "knack" && e.what === "boom")).toBe(true)
})

it("has nothing to turn while the pretzel is gone", () => {
  const run = armed("pretzel")
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.thrown !== null)
  play(run, { spell: true }, 16)
  expect(run.hero.thrown).not.toBeNull()
  expect(isTurning(run)).toBe(false)
})

it("throws flour into a stone that turns by the other key", () => {
  const run = armed("woodpecker")
  playUntil(run, isTurning, { spell: true }, 80)
  const { thrown } = knackOf(run)
  play(run, { spell: true, attack: true }, 20)
  expect(knackOf(run).thrown).toBe(thrown + 1)
  expect(isTurning(run)).toBe(true)
})

it("grinds flour by how hard he hits, and not by how often", () => {
  const run = armed("woodpecker", HALL)
  apart(run, 10)
  knackOf(run).handfuls = 0
  const { health } = run.rooms[run.at].foes[0]
  play(run, { attack: true }, 40)
  expect(run.rooms[run.at].foes[0].health).toBeLessThan(health)
  expect(knackOf(run).handfuls).toBeLessThan(HANDFULS - 1)
})
