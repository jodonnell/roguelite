import { describe, expect, it } from "vitest"
import { HANDFULS } from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { heftOf } from "@/src/sim/stone"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponsOf } from "@/src/sim/weapons/rack"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "@/test/sim/weapons/wield"

const armed = (weapon: WeaponName, picture = EMPTY) => wield(weapon, picture)
const knackOf = ({ hero }: Run): MillerKnack => {
  if (hero.knack?.of !== "miller") throw new Error("This is no miller")
  return hero.knack
}
const isTurning = (run: Run) =>
  run.hero.move === "knack" && knackOf(run).turning !== null
const HOLD: Partial<Input> = { spell: true }

describe.each(weaponsOf("miller"))("the miller with the %s", (weapon) => {
  it("turns it for as long as the key is held", () => {
    const run = armed(weapon)
    playUntil(run, isTurning, HOLD, 80)
    play(run, HOLD, 100)
    expect(isTurning(run)).toBe(true)
    playUntil(run, ({ hero }) => hero.move === "free")
  })

  it("hits as hard with it once it is heavy as he does himself", () => {
    const run = armed(weapon, HALL)
    apart(run, 900)
    playUntil(run, isTurning, HOLD, 80)
    playUntil(run, () => heftOf(knackOf(run).turning) === 1, HOLD)
    // Within reach of all of them.
    apart(run, 45)
    play(run, HOLD, 40)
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

/** A handful of flour hangs there, and then he strikes, and holds that for so long. */
const lights = (weapon: WeaponName, holds: number, heat = 0) => {
  const run = armed(weapon)
  play(run, { spell: true }, 1)
  play(run, {}, 30)
  const { craft } = run.hero
  if (craft?.of === "pancake") craft.heat = heat
  play(run, { attack: true }, holds)
  const events = play(run, {}, 60)
  return events.some((e) => e.type === "knack" && e.what === "boom")
}

it("lights flour with a pancake that is hot, and not with a cold one", () => {
  expect(lights("pancake", 1, 1)).toBe(true)
  expect(lights("pancake", 1)).toBe(false)
})

it("lights flour with the pin that rolls through it", () => {
  expect(lights("rollingPin", 90)).toBe(true)
})

it("throws flour into a stone that turns by the other key", () => {
  const run = armed("pancake")
  playUntil(run, isTurning, { spell: true }, 80)
  const { thrown } = knackOf(run)
  play(run, { spell: true, attack: true }, 20)
  expect(knackOf(run).thrown).toBe(thrown + 1)
  expect(isTurning(run)).toBe(true)
})

it("grinds flour by how hard he hits, and not by how often", () => {
  const run = armed("pancake", HALL)
  apart(run, 10)
  knackOf(run).handfuls = 0
  const { health } = run.rooms[run.at].foes[0]
  for (let i = 0; i < 2; i += 1) {
    play(run, { attack: true }, 1)
    play(run, {}, 40)
  }
  expect(run.rooms[run.at].foes[0].health).toBeLessThan(health)
  expect(knackOf(run).handfuls).toBeLessThan(HANDFULS - 1)
})
