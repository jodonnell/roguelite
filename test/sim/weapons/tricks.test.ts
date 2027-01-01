import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { isRiposte } from "@/src/sim/heroes/styles/grandmother"
import type { Run } from "@/src/sim/state"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { MEAL } from "@/src/sim/weapons/ways/dachshund"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, handsFor, wield } from "./wield"

/*
 * What a hero does with the attack key is its own, whatever is in its hand. A weapon
 * adds a trick to that, and knows nothing of who holds it.
 */

type Events = ReturnType<typeof play>

const all = Object.keys(weapons) as WeaponName[]

const facing = (hero: HeroName, weapon: WeaponName, gap = 40) => {
  const run = wield(weapon, HALL, { hero })
  apart(run, gap)
  return run
}
const alone = (hero: HeroName, weapon: WeaponName) =>
  wield(weapon, EMPTY, { hero })

const isOver = ({ hero }: Run) => hero.move === "free" && !hero.thrown
/** Presses once, and waits until all of it is over. */
const pressOnce = (run: Run, keys: Parameters<typeof play>[1] = {}): Events => [
  ...play(run, { ...keys, attack: true }, 1),
  ...playUntil(run, isOver, {}, 400),
]
const says = (events: Events, what: string) =>
  events.some((event) => event.type === "knack" && event.what === what)

/** What each hero does that nobody else does, with whatever is in its hand. */
const OWN: Record<HeroName, (weapon: WeaponName) => boolean> = {
  angler(weapon) {
    const run = facing("angler", weapon)
    return says(pressOnce(run), "scoop")
  },
  beekeeper(weapon) {
    const run = facing("beekeeper", weapon, 5 * CELL)
    return says(pressOnce(run), "send")
  },
  bellguard(weapon) {
    const run = alone("bellguard", weapon)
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
    const run = alone("doorward", weapon)
    play(run, { spell: true }, 1)
    play(run, { right: true }, 40)
    return says(play(run, { attack: true }, 2), "creak")
  },
  foxglove(weapon) {
    return says(pressOnce(facing("foxglove", weapon, 6 * CELL)), "light")
  },
  grandmother(weapon) {
    const run = facing("grandmother", weapon, 2 * CELL)
    play(run, { dash: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, { attack: true }, 1)
    return isRiposte(run.hero)
  },
  magpie(weapon) {
    const run = facing("magpie", weapon, 30)
    const foe = run.rooms[run.at].foes[0]
    play(run, { dash: true }, 1)
    playUntil(run, ({ hero }) => hero.x > foe.x && hero.move === "free")
    play(run, { attack: true }, 1)
    return run.hero.facing < 0
  },
  miller(weapon) {
    const run = alone("miller", weapon)
    const events = playUntil(
      run,
      () => run.events.some((e) => e.type === "knack" && e.what === "full"),
      { attack: true },
    )
    events.push(...play(run, {}, 20))
    return says(events, "quake")
  },
  warhorse(weapon) {
    const run = facing("warhorse", weapon)
    const { facing: before } = run.hero
    return says(pressOnce(run), "off") && run.hero.facing === -before
  },
}

/** Whether a weapon with a way of its own tells that it did something. */
const crafts = (hero: HeroName, weapon: WeaponName) => {
  const run = facing(hero, weapon)
  const events = [1, 2, 3].flatMap(() => pressOnce(run))
  return events.some((e) => e.type === "craft" && e.weapon === weapon)
}

/** What each weapon does with whoever holds it. A new one gets a line here. */
const TRICKS: Record<WeaponName, (hero: HeroName) => boolean> = {
  chandelier: (hero) => crafts(hero, "chandelier"),
  clapper(hero) {
    const run = alone(hero, "clapper")
    play(run, { attack: true }, run.stats.chargeSteps + 40)
    return play(run, {}, 20).some(({ type }) => type === "toll")
  },
  dachshund(hero) {
    const run = facing(hero, "dachshund")
    // It grows once it has eaten.
    const events = Array.from({ length: 2 * MEAL }, () => {
      apart(run, 40)
      run.hero.facing = 1
      // What the angler has thrown has to land first.
      return [...pressOnce(run), ...play(run, {}, 50)]
    }).flat()
    return events.some((e) => e.type === "craft" && e.what === "grows")
  },
  fiddle: (hero) => crafts(hero, "fiddle"),
  smoker: (hero) => crafts(hero, "smoker"),
  tuningFork(hero) {
    const run = facing(hero, "tuningFork")
    const events = [...pressOnce(run), ...play(run, {}, 30)]
    return events.some((e) => e.type === "craft" && e.what === "chord")
  },
  gong(hero) {
    const run = facing(hero, "gong")
    craftIn(run.hero, "gong").hum = 1
    const events = [1, 2, 3].flatMap(() => pressOnce(run))
    return events.some((e) => e.type === "craft" && e.what === "booms")
  },
  ladle(hero) {
    const run = facing(hero, "ladle")
    run.hero.soup = run.stats.ladleful
    return pressOnce(run).some(({ type }) => type === "serve")
  },
  pancake: (hero) => crafts(hero, "pancake"),
  pretzel(hero) {
    const run = alone(hero, "pretzel")
    return pressOnce(run).some(({ type }) => type === "catch")
  },
  sloth(hero) {
    const run = alone(hero, "sloth")
    const { y } = run.hero
    const events = play(run, { up: true, attack: true }, 1)
    events.push(...play(run, { up: true }, 40))
    const has = events.some((e) => e.type === "craft" && e.what === "grabs")
    return has && run.hero.y < y && !run.hero.isGrounded
  },
  steeple(hero) {
    const run = alone(hero, "steeple")
    const { y } = run.hero
    play(run, { spell: true }, 1)
    play(run, { right: true }, 20)
    play(run, { right: true, attack: true }, 1)
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero: { vy } }) => vy >= 0)
    return y - run.hero.y > 2 * CELL
  },
  suitcase(hero) {
    const run = alone(hero, "suitcase")
    const events = play(run, { jump: true }, 2)
    events.push(
      ...playUntil(run, ({ hero }) => hero.isGrounded, { jump: true }, 400),
    )
    return events.some((e) => e.type === "craft" && e.what === "lands")
  },
  weathercock(hero) {
    const run = alone(hero, "weathercock")
    play(run, { up: true, attack: true }, 3)
    return run.hero.isHigh
  },
  windupKey: (hero) => crafts(hero, "windupKey"),
  woodpecker(hero) {
    const run = facing(hero, "woodpecker", 30)
    const foe = run.rooms[run.at].foes[0]
    let angriest = 0
    for (let i = 0; i < 240; i += 1) {
      foe.x = run.hero.x + run.hero.facing * 60
      play(run, { attack: true }, 1)
      angriest = Math.max(angriest, run.hero.streak)
    }
    return angriest > 1
  },
}

const pairs = all.flatMap((weapon) =>
  handsFor(weapon).map((hero) => [hero, weapon] as const),
)

describe("a hero with a weapon of its own", () => {
  it.each(pairs)(
    "fights in its own way: the %s with the %s",
    (hero, weapon) => {
      expect(OWN[hero](weapon)).toBe(true)
    },
  )
  it.each(pairs)("has its trick: the %s with the %s", (hero, weapon) => {
    expect(TRICKS[weapon](hero)).toBe(true)
  })
})

describe("a weapon that has left the hand", () => {
  it("does on its way what the blow would have done", () => {
    /** By a throw that so many blows went before. */
    const lostBy = (chain: number) => {
      const run = facing("bellguard", "pretzel", 3 * CELL)
      const foe = run.rooms[run.at].foes[0]
      Object.assign(run.hero, { chain, chainLeft: 10 })
      pressOnce(run)
      return 10_000 - foe.health
    }
    expect(lostBy(2)).toBeGreaterThan(lostBy(0))
  })

  it("leaves the witch her light, and is called by the same press", () => {
    const run = alone("foxglove", "pretzel")
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero: { thrown, move } }) => !!thrown && move === "free")
    const events = play(run, { attack: true }, 1)
    expect(run.hero.thrown?.isReturning).toBe(true)
    events.push(...play(run, {}, 10))
    expect(says(events, "light")).toBe(true)
  })

  it("leaves the horse its hooves", () => {
    const run = facing("warhorse", "pretzel")
    const foe = run.rooms[run.at].foes[0]
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, () => foe.health < 10_000))
    expect(run.hero.thrown).not.toBeNull()
    const kinds = events.flatMap((e) => (e.type === "foeHit" ? [e.foe] : []))
    expect(kinds).toContain(foe.id)
  })
})
