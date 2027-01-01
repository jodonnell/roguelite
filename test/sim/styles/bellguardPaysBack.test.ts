import { describe, expect, it } from "vitest"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import { REELS_STEPS } from "@/src/sim/heroes/knacks/bell/payBack"
import { hurtHero } from "@/src/sim/hurt"
import type { RoomName } from "@/src/sim/rooms"
import { attacksKnown, isLord } from "@/src/sim/revenge/attacks"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil, runIn } from "../play"

/*
 * What he catches in his bell he pays back: his next blow has all of the caught one in
 * it. So the harder they hit, the harder he does.
 */

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@.c.................#
##############################
`
const SOFT = 8
const HARD = 30

const bellOf = (run: Run) => run.hero.knack as BellguardKnack
const foeOf = (run: Run): Foe => run.rooms[run.at].foes[0]
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const whatOf = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))

const inHall = (picture = HALL) => {
  const run = runIn(picture, { stats: heroes.bellguard.stats })
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { mood: "rest", moodSteps: -10_000, health: 1000 })
  }
  return run
}
/** It strikes him while he is in the bell, `late` steps after he has ducked. */
const isStruck = (run: Run, damage: number, late = 1) => {
  const foe = foeOf(run)
  play(run, { spell: true }, late)
  setMood(foe, "strike")
  hurtHero(run, damage, foe.x, { foe })
  play(run, {}, 1)
  setMood(foe, "rest")
  foe.moodSteps = -10_000
  playUntil(run, () => run.freeze === 0)
}
/** A blow at a foe that is put before him. */
const blow = (run: Run) => {
  const foe = foeOf(run)
  Object.assign(foe, { x: run.hero.x + 90, y: run.hero.y, vx: 0 })
  const { health } = foe
  const events = play(run, { attack: true }, 1)
  events.push(...playUntil(run, () => foe.health < health, {}, 40))
  events.push(...playUntil(run, isFree))
  return { taken: health - foe.health, events }
}

/** Until nothing is left of it. Meanwhile the foe is where it cannot run into him. */
const waitOut = (run: Run) => {
  playUntil(run, isFree)
  for (let step = 0; step < REELS_STEPS; step++) {
    foeOf(run).x = run.hero.x + 200
    play(run, {}, 1)
  }
  Object.assign(foeOf(run), { mood: "rest", moodSteps: -10_000, stunSteps: 0 })
}

describe("a blow that the bell has caught", () => {
  it("is paid back with the next, and the harder the harder it was", () => {
    const plain = inHall()
    const [, , third] = [blow(plain), blow(plain), blow(plain)]
    const answers = [SOFT, HARD].map((damage) => {
      const run = inHall()
      isStruck(run, damage)
      const { taken, events } = blow(run)
      expect(whatOf(events)).toContain("paid")
      return taken
    })
    expect(answers[0]).toBeGreaterThan(third.taken)
    expect(answers[1]).toBeGreaterThan(answers[0])
  })

  it("leaves whoever gets it back reeling, and open to each blow until that is over", () => {
    const run = inHall()
    isStruck(run, HARD)
    blow(run)
    const plain = blow(inHall()).taken
    expect(blow(run).taken).toBeGreaterThan(1.5 * plain)
    waitOut(run)
    expect(blow(run).taken).toBe(plain)
  })

  it("is paid back only once", () => {
    const run = inHall()
    isStruck(run, HARD)
    blow(run)
    waitOut(run)
    expect(blow(run).taken).toBe(blow(inHall()).taken)
  })

  it("is forgotten if he waits too long", () => {
    const run = inHall()
    isStruck(run, HARD)
    play(run, {}, 60)
    expect(blow(run).taken).toBe(blow(inHall()).taken)
  })

  it("is not, if it has knocked the bell over his eyes", () => {
    const run = inHall()
    isStruck(run, HARD, 13)
    expect(bellOf(run).owed).toBe(0)
  })

  it("goes through a guard", () => {
    const run = inHall(HALL.replace("c", "g"))
    isStruck(run, HARD)
    Object.assign(foeOf(run), { facing: -1, mood: "idle", stunSteps: 0 })
    expect(blow(run).taken).toBeGreaterThan(0)
  })

  it("goes into a blow from above as well", () => {
    const run = inHall()
    isStruck(run, HARD)
    const foe = foeOf(run)
    Object.assign(run.hero, { y: run.hero.y - 120, isGrounded: false })
    Object.assign(foe, { x: run.hero.x, vx: 0 })
    play(run, { attack: true, down: true }, 1)
    expect(whatOf(play(run, { down: true }, 20))).toContain("paid")
  })
})

const LORDS: readonly RoomName[] = [
  "bellChamber",
  "organLoft",
  "dryingLoft",
  "topDrawer",
  "weighHouse",
  "longRoofs",
  "recordHall",
  "underTheBed",
]

const NOT_BY_ITSELF: readonly string[] = ["stop", "stays", "echo"]

describe.each(LORDS)("the lord of %s", (room) => {
  const facing = () => {
    const { stats } = heroes.bellguard
    const ringer = { name: "Wren", hero: "bellguard", quirk: "storyteller" }
    const run = atBoss(room, { ringer: ringer as Run["ringer"], stats })
    run.hero.safeSteps = 1e6
    const isAwake = () => foeOf(run).mood === "windup"
    playUntil(run, isAwake, {}, 2400)
    return run
  }

  it("is stopped by the bell in each of its attacks, which he then owes it", () => {
    const run = facing()
    for (const foe of run.rooms[run.at].foes) {
      if (!isLord(foe.kind)) continue
      for (const attack of attacksKnown(foe.kind)) {
        // What is done only by way of an idea, or by an echo, is no strike of his own.
        if (NOT_BY_ITSELF.includes(attack)) continue
        const now = structuredClone(run)
        const it = now.rooms[now.at].foes.find(({ id }) => id === foe.id)!
        const { health } = now.hero
        play(now, { spell: true }, 1)
        now.hero.safeSteps = 0
        Object.assign(it, { attack, mood: "strike", moodSteps: 1 })
        hurtHero(now, HARD, it.x, { foe: it })
        play(now, {}, 1)
        expect(now.hero.health, attack).toBe(health)
        expect(it.mood, attack).not.toBe("strike")
        expect(bellOf(now).owed, attack).toBeGreaterThan(0)
      }
    }
  })
})

it("has a lord stand still for it, whom nothing else holds for so long", () => {
  const { stats } = heroes.bellguard
  const ringer = {
    name: "Wren",
    hero: "bellguard",
    quirk: "storyteller",
  } as const
  const run = atBoss("dryingLoft", { ringer, stats })
  const her = foeOf(run)
  run.hero.safeSteps = 1e6
  playUntil(run, () => her.mood === "windup", {}, 2400)
  run.hero.safeSteps = 0
  isStruck(run, HARD)
  const isPaid = (now: Run) => whatOf(now.events).includes("paid")
  const comesNear = (now: Run) => {
    // She would fly up again before his hammer is there.
    Object.assign(her, { x: run.hero.x + 90, y: run.hero.y, vx: 0, vy: 0 })
    return isPaid(now)
  }
  playUntil(run, comesNear, { attack: true }, 40)
  playUntil(run, () => run.freeze === 0)
  play(run, {}, REELS_STEPS / 2)
  expect(her.stunSteps).toBeGreaterThan(0)
})

it("says the Stenotaph's own word to him, as nothing else hurts him", () => {
  const { stats } = heroes.bellguard
  const ringer = {
    name: "Wren",
    hero: "bellguard",
    quirk: "storyteller",
  } as const
  const run = atBoss("recordHall", { ringer, stats })
  run.hero.safeSteps = 1e6
  const him = foeOf(run)
  playUntil(run, () => him.mood === "windup", {}, 2400)
  const takenBy = (damage: number) => {
    const now = structuredClone(run)
    const clerk = foeOf(now)
    now.hero.x = clerk.x - 120
    now.hero.y = clerk.y
    now.hero.safeSteps = 0
    if (damage > 0) isStruck(now, damage)
    // He stays where he is, and doesn't jump.
    Object.assign(clerk, { mood: "rest", moodSteps: -10_000, vx: 0, vy: 0 })
    Object.assign(now.hero, { x: clerk.x - 120, y: clerk.y, safeSteps: 1e6 })
    const { health } = clerk
    play(now, { attack: true, right: true }, 1)
    play(now, {}, 30)
    return health - clerk.health
  }
  expect(takenBy(HARD)).toBeGreaterThan(5 * takenBy(0) + 10)
})
