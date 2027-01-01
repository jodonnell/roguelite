import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { isRiposte } from "@/src/sim/heroes/styles/grandmother"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponNames, weaponOf } from "@/src/sim/weapons/rack"
import { MEAL } from "@/src/sim/weapons/ways/dachshund"
import { isBored } from "@/src/sim/weapons/ways/woodpecker"
import { play, playUntil } from "@/test/sim/play"
import { shoot } from "../knacks/deeds"
import { apart, EMPTY, HALL, wield } from "./wield"

/*
 * What a hero does with the attack key is its own, whatever is in its hand. A weapon
 * adds a trick to that, and knows nothing of who holds it.
 */

type Events = ReturnType<typeof play>

const facing = (weapon: WeaponName, gap = 40) => {
  const run = wield(weapon, HALL)
  apart(run, gap)
  return run
}
const alone = (weapon: WeaponName) => wield(weapon, EMPTY)

const isOver = ({ hero }: Run) => hero.move === "free" && !hero.thrown
/** Presses once, and waits until all of it is over. */
const pressOnce = (run: Run, keys: Parameters<typeof play>[1] = {}): Events => [
  ...play(run, { ...keys, attack: true }, 1),
  ...playUntil(run, isOver, {}, 400),
]
/** The grandmother steps back out of a blow, so that she may answer it. */
const stepOut = (run: Run) => {
  play(run, { dash: true }, 1)
  shoot(run)
  playUntil(run, ({ hero }) => hero.move === "free")
}
const says = (events: Events, what: string) =>
  events.some((event) => event.type === "knack" && event.what === what)

/** The pin that goes off takes the place of the floor that shakes. */
const rolls = (events: Events) =>
  events.some((event) => event.type === "craft" && event.what === "rolls")

/** What each hero does that nobody else does, with whatever is in its hand. */
const OWN: Record<HeroName, (weapon: WeaponName) => boolean> = {
  angler(weapon) {
    const run = facing(weapon)
    return says(pressOnce(run), "scoop")
  },
  beekeeper(weapon) {
    const run = facing(weapon, 5 * CELL)
    return says(pressOnce(run), "send")
  },
  bellguard(weapon) {
    const run = alone(weapon)
    const blows = [1, 2, 3].map(() => {
      play(run, { attack: true }, 1)
      const { chain } = run.hero
      const isReady = ({ hero }: Run) =>
        hero.move === "free" && hero.isGrounded && !hero.thrown
      playUntil(run, isReady, {}, 400)
      return chain
    })
    return blows.join() === "1,2,3"
  },
  doorward(weapon) {
    const run = alone(weapon)
    play(run, { spell: true }, 1)
    play(run, { right: true }, 40)
    return says(play(run, { attack: true }, 2), "creak")
  },
  foxglove(weapon) {
    return says(pressOnce(facing(weapon, 6 * CELL)), "light")
  },
  grandmother(weapon) {
    const run = facing(weapon, 2 * CELL)
    stepOut(run)
    play(run, { attack: true }, 1)
    return isRiposte(run.hero)
  },
  magpie(weapon) {
    const run = facing(weapon, 30)
    const foe = run.rooms[run.at].foes[0]
    play(run, { dash: true }, 1)
    playUntil(run, ({ hero }) => hero.x > foe.x && hero.move === "free")
    play(run, { attack: true }, 1)
    return run.hero.facing < 0
  },
  miller(weapon) {
    const run = alone(weapon)
    const events = playUntil(
      run,
      () => run.events.some((e) => e.type === "knack" && e.what === "full"),
      { attack: true },
    )
    events.push(...play(run, {}, 20))
    return says(events, "quake") || rolls(events)
  },
  warhorse(weapon) {
    const run = facing(weapon)
    const { facing: before } = run.hero
    return says(pressOnce(run), "off") && run.hero.facing === -before
  },
}

/** Whether a weapon with a way of its own tells that it did something. */
const crafts = (weapon: WeaponName) => {
  const run = facing(weapon)
  const events = [1, 2, 3].flatMap(() => pressOnce(run))
  return events.some((e) => e.type === "craft" && e.weapon === weapon)
}

/** What each weapon does with whoever holds it. A new one gets a line here. */
const TRICKS: Record<WeaponName, () => boolean> = {
  chandelier: () => crafts("chandelier"),
  clapper() {
    const run = alone("clapper")
    play(run, { attack: true }, run.stats.chargeSteps + 40)
    return play(run, {}, 20).some(({ type }) => type === "toll")
  },
  dachshund() {
    const run = facing("dachshund")
    // It grows once it has eaten.
    const events = Array.from({ length: 2 * MEAL }, () => {
      apart(run, 40)
      run.hero.facing = 1
      // What the angler has thrown has to land first.
      return [...pressOnce(run), ...play(run, {}, 50)]
    }).flat()
    return events.some((e) => e.type === "craft" && e.what === "grows")
  },
  fiddle: () => crafts("fiddle"),
  smoker: () => crafts("smoker"),
  tuningFork() {
    const run = facing("tuningFork")
    const events = [...pressOnce(run), ...play(run, {}, 30)]
    return events.some((e) => e.type === "craft" && e.what === "chord")
  },
  gong() {
    const run = facing("gong")
    craftIn(run.hero, "gong").hum = 1
    const events = [1, 2, 3].flatMap(() => pressOnce(run))
    return events.some((e) => e.type === "craft" && e.what === "booms")
  },
  ladle() {
    const run = facing("ladle")
    run.hero.soup = run.stats.ladleful
    stepOut(run)
    return pressOnce(run).some(({ type }) => type === "serve")
  },
  net() {
    const events = pressOnce(facing("net"))
    return events.some((e) => e.type === "craft" && e.what === "caught")
  },
  pancake: () => crafts("pancake"),
  pretzel() {
    const run = alone("pretzel")
    return pressOnce(run).some(({ type }) => type === "catch")
  },
  rollingPin() {
    const run = alone("rollingPin")
    play(run, { attack: true }, 90)
    return rolls(play(run, {}, 12))
  },
  sloth() {
    const run = alone("sloth")
    const { y } = run.hero
    const events = play(run, { up: true, attack: true }, 1)
    events.push(...play(run, { up: true }, 40))
    const has = events.some((e) => e.type === "craft" && e.what === "grabs")
    return has && run.hero.y < y && !run.hero.isGrounded
  },
  steeple() {
    const run = alone("steeple")
    const { y } = run.hero
    play(run, { spell: true }, 1)
    play(run, { right: true }, 20)
    play(run, { right: true, attack: true }, 1)
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero: { vy } }) => vy >= 0)
    return y - run.hero.y > 2 * CELL
  },
  suitcase() {
    const run = alone("suitcase")
    const events = play(run, { jump: true }, 2)
    events.push(
      ...playUntil(run, ({ hero }) => hero.isGrounded, { jump: true }, 400),
    )
    return events.some((e) => e.type === "craft" && e.what === "lands")
  },
  weathercock() {
    const run = alone("weathercock")
    play(run, { up: true, attack: true }, 3)
    return run.hero.isHigh
  },
  windupKey: () => crafts("windupKey"),
  woodpecker() {
    const run = facing("woodpecker", 30)
    const foe = run.rooms[run.at].foes[0]
    for (let i = 0; i < 120; i += 1) {
      foe.x = run.hero.x + run.hero.facing * 60
      play(run, { attack: true }, 1)
    }
    return isBored(run.hero, foe.id)
  },
}

const pairs = weaponNames.map(
  (weapon) => [weaponOf(weapon).hero, weapon] as const,
)

describe("a hero with a weapon of its own", () => {
  it.each(pairs)(
    "fights in its own way: the %s with the %s",
    (hero, weapon) => {
      expect(OWN[hero](weapon)).toBe(true)
    },
  )
  it.each(pairs)("has its trick: the %s with the %s", (_, weapon) => {
    expect(TRICKS[weapon]()).toBe(true)
  })
})
