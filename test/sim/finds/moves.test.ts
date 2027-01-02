import { describe, expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import type { FindName } from "@/src/sim/finds"
import type { Thing } from "@/src/sim/finds/find"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { createKnack } from "@/src/sim/knack"
import { castsOf, freshSpell } from "@/src/sim/conjure"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

const FLOOR = 9 * CELL
const JUMP = 4 * CELL

const thingsOf = (run: Run, name: FindName): Thing[] =>
  run.finds.things.filter(({ find }) => find === name)
const [HIGH] = [FLOOR - JUMP]

/** Lets go of the hero in the air. */
const lift = (run: Run, y = HIGH) => {
  Object.assign(run.hero, { y, wasY: y, vx: 0, vy: 0 })
  Object.assign(run.hero, { isGrounded: false, coyote: 0, move: "free" })
}
const isStanding = ({ hero }: Run) => hero.isGrounded && hero.move === "free"

describe("the flighty carpet", () => {
  const onCarpet = (more: readonly FindName[] = []) => {
    const run = fieldWith(["flightyCarpet", ...more])
    lift(run)
    play(run, { right: true, dash: true }, 1)
    playUntil(run, isStanding, {}, 60)
    return run
  }

  it("catches whoever dashes in the air, and holds", () => {
    const run = onCarpet()
    const { y } = run.hero
    expect(y).toBeLessThan(FLOOR - CELL)
    play(run, {}, 60)
    expect(run.hero.y).toBe(y)
    expect(run.hero.isGrounded).toBe(true)
  })

  it("isn't there without it, nor after a dash on the floor", () => {
    const none = fieldWith([])
    lift(none)
    play(none, { right: true, dash: true }, 1)
    playUntil(none, isStanding)
    expect(none.hero.y).toBe(FLOOR)
    const run = fieldWith(["flightyCarpet"])
    play(run, { right: true, dash: true }, 1)
    play(run, {}, 5)
    expect(thingsOf(run, "flightyCarpet")).toHaveLength(0)
  })

  it("can be jumped from, dropped through and dashed on from", () => {
    const jumps = onCarpet()
    const { y } = jumps.hero
    play(jumps, { jump: true }, 6)
    expect(jumps.hero.y).toBeLessThan(y - CELL / 2)
    const drops = onCarpet()
    play(drops, { down: true, jump: true }, 1)
    playUntil(drops, isStanding)
    expect(drops.hero.y).toBe(FLOOR)
    const goesOn = onCarpet()
    playUntil(goesOn, ({ hero }) => hero.dashRest === 0)
    const { x } = goesOn.hero
    play(goesOn, { left: true, dash: true }, 1)
    playUntil(goesOn, isStanding)
    expect(goesOn.hero.y).toBe(y)
    expect(goesOn.hero.x).toBeLessThan(x - CELL)
  })

  it("is as far as one gets where a slanting ceiling comes down to it", () => {
    const run = onCarpet()
    const { hero, rooms, at } = run
    const head = Math.floor((hero.y - hero.height) / CELL)
    const beside = Math.floor((hero.x + hero.width / 2) / CELL)
    rooms[at].grid = rooms[at].grid.map((cells, row) =>
      cells.map((cell, column) => {
        if (row > head || column < beside) return cell
        return row === head && column === beside ? "roof down" : "solid"
      }),
    )
    play(run, { right: true }, CELL / 2, () => !isClear(hero, rooms[at].grid))
    expect(isClear(hero, rooms[at].grid)).toBe(true)
    expect(hero.isGrounded).toBe(true)
  })

  it("comes down on enemies once it is left, and wraps one up", () => {
    const run = onCarpet()
    const foe = putFoe(run, 0)
    play(run, {}, 30)
    expect(lossOf(foe)).toBe(0)
    play(run, { jump: true }, 1)
    playUntil(run, () => lossOf(foe) > 0, {}, 60)
    expect(foe.heldSteps).toBeGreaterThan(0)
    playUntil(run, () => thingsOf(run, "flightyCarpet").length === 0)
  })

  it("holds nobody for ever", () => {
    const run = onCarpet()
    playUntil(run, ({ hero }) => hero.y === FLOOR)
  })

  it.each(Object.keys(heroes) as HeroName[])(
    "catches the %s",
    (hero: HeroName) => {
      const run = fieldWith(["flightyCarpet"], heroes[hero].stats)
      run.heir = { ...run.heir, hero }
      run.hero.knack = createKnack(hero, run.stats)
      lift(run)
      const events = play(run, { right: true, dash: true }, 1)
      events.push(...play(run, { right: true }, 3))
      // Some have something else on the key of the dash in the air.
      if (thingsOf(run, "flightyCarpet").length === 0) return
      playUntil(run, isStanding)
      expect(run.hero.y).toBeLessThan(FLOOR)
    },
  )

  it("has steam on it, which throws a jump higher", () => {
    const speed = (more: readonly FindName[]) => {
      const run = onCarpet(more)
      const [{ x, reach, facing }] = thingsOf(run, "flightyCarpet")
      run.hero.x = x - reach * facing
      play(run, { jump: true }, 1)
      return -run.hero.vy
    }
    expect(speed(["quarrelsomeKettle"])).toBeGreaterThan(speed([]) * 1.2)
  })

  it("comes down on enemies that a shadow has called under it", () => {
    const run = onCarpet(["leftBehindShadow"])
    expect(run.lure).not.toBeNull()
    const [{ x, reach }] = thingsOf(run, "flightyCarpet")
    expect(Math.abs((run.lure?.x ?? 0) - x)).toBeLessThanOrEqual(reach)
  })

  it("lies in no wall", () => {
    const run = runIn(`
############
#..........#
#..........#
#..........#
#.......@..#
############
`)
    run.hero.knack = null
    run.finds.has.push("flightyCarpet")
    lift(run, 4 * CELL)
    play(run, { right: true, dash: true }, 1)
    play(run, { right: true }, 25)
    const [{ x, reach }] = thingsOf(run, "flightyCarpet")
    expect(x + reach).toBeLessThanOrEqual(11 * CELL)
  })
})

describe("the welcome mat", () => {
  /** Falls on a foe, without striking. */
  const fallOn = (
    finds: readonly FindName[],
    foe: Parameters<typeof putFoe>[2] = {},
  ) => {
    const run = fieldWith(finds)
    run.spell = { ...freshSpell("springCabbage"), effort: 0 }
    const one = putFoe(run, 0, foe)
    lift(run)
    const { health } = one
    const { length } = run.events
    playUntil(run, ({ hero }) => hero.vy < 0 || hero.isGrounded, {}, 90)
    return { run, foe: one, health, length }
  }

  it("throws the hero up from an enemy it lands on, and hurts that", () => {
    const { run, foe } = fallOn(["welcomeMat"])
    expect(run.hero.vy).toBeLessThan(0)
    expect(lossOf(foe)).toBeGreaterThan(0)
    const without = fallOn([])
    expect(without.run.hero.y).toBe(FLOOR)
    expect(lossOf(without.foe)).toBe(0)
  })

  it("lets no touch hurt who lands", () => {
    const run = fieldWith(["welcomeMat"])
    run.hero.safeSteps = 0
    putFoe(run, 0)
    lift(run)
    const { health } = run.hero
    playUntil(run, ({ hero }) => hero.vy < 0)
    play(run, {}, 5)
    expect(run.hero.health).toBe(health)
  })

  it("dazes an enemy, which is awake again before the next bounce", () => {
    const { run, foe } = fallOn(["welcomeMat"])
    expect(foe.dazedSteps).toBeGreaterThan(0)
    foe.stunSteps = 0
    playUntil(run, () => foe.dazedSteps === 0, { jump: true })
    expect(run.hero.y).toBeLessThan(foe.y - foe.height)
  })

  it("charges the spell", () => {
    const { run } = fallOn(["welcomeMat"])
    expect(castsOf(run)).toBeGreaterThan(0)
    expect(castsOf(run)).toBeLessThan(1)
  })

  it("does nothing on the way up, or beside an enemy", () => {
    const run = fieldWith(["welcomeMat"])
    const foe = putFoe(run, 40)
    play(run, { jump: true }, 8)
    expect(lossOf(foe)).toBe(0)
  })

  it("lands on whoever the librarian has silenced, too", () => {
    const { run, foe } = fallOn(["welcomeMat", "librariansShush"], {
      kind: "crumbailiff",
    })
    expect(lossOf(foe)).toBeGreaterThan(0)
    play(run, {}, 1)
    playUntil(run, ({ hero }) => hero.vy > 0)
    foe.heldSteps = 1000
    const before = foe.health
    const charged = castsOf(run)
    playUntil(run, () => foe.health < before)
    expect(run.hero.vy).toBeLessThan(0)
    expect(castsOf(run)).toBeGreaterThan(charged)
  })

  it("calls down lightning, with thunder in a sock", () => {
    const other = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      putFoe(run, 0)
      const far = putFoe(run, 5 * CELL)
      lift(run)
      playUntil(run, ({ hero }) => hero.vy < 0 || hero.isGrounded)
      play(run, {}, 3)
      return lossOf(far)
    }
    expect(other(["welcomeMat"])).toBe(0)
    expect(other(["welcomeMat", "sockThunder"])).toBeGreaterThan(0)
  })
})

describe("the mirror that answers back", () => {
  const dashThrough = (
    finds: readonly FindName[],
    mood: "idle" | "strike" = "strike",
  ) => {
    const run = fieldWith(finds)
    run.hero.safeSteps = 0
    const foe = putFoe(run, 3 * CELL)
    foe.mood = mood
    const { health } = run.hero
    play(run, { right: true, dash: true }, 1)
    play(run, {}, 40)
    return { run, foe, lost: health - run.hero.health }
  }

  it("gives an attack back to whoever began it", () => {
    const { foe, lost } = dashThrough(["answeringMirror"])
    expect(lost).toBe(0)
    expect(lossOf(foe)).toBeGreaterThan(0)
    const without = dashThrough([])
    expect(without.lost).toBeGreaterThan(0)
    expect(lossOf(without.foe)).toBe(0)
  })

  it("has nothing to answer to one who does nothing", () => {
    const { foe, lost } = dashThrough(["answeringMirror"], "idle")
    expect(lost).toBe(0)
    expect(lossOf(foe)).toBe(0)
  })

  it("answers only a dash", () => {
    const run = fieldWith(["answeringMirror"])
    run.hero.safeSteps = 0
    const foe = putFoe(run, 0)
    foe.mood = "strike"
    const { health } = run.hero
    play(run, {}, 5)
    expect(run.hero.health).toBeLessThan(health)
    expect(lossOf(foe)).toBe(0)
  })

  it("sends a shot back to whoever is there", () => {
    const run = fieldWith(["answeringMirror"])
    run.hero.safeSteps = 0
    const foe = putFoe(run, 8 * CELL)
    const { x, y, health } = run.hero
    launch(run, {
      look: "blot",
      size: 30,
      damage: 10,
      gravity: 0,
      vx: -9,
      vy: 0,
      x: x + 3 * CELL,
      y: y - 40,
    })
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => lossOf(foe) > 0, {}, 90)
    expect(run.hero.health).toBe(health)
  })

  it("has whoever gets an attack back float up, with the moon", () => {
    const { run } = dashThrough(["answeringMirror", "moonInABucket"])
    expect(thingsOf(run, "moonInABucket")).toHaveLength(1)
  })

  it("keeps the crown whole", () => {
    const { run } = dashThrough(["answeringMirror", "eggshellCrown"])
    expect(run.finds.crit.isSure).toBe(true)
    const without = dashThrough(["eggshellCrown"])
    expect(without.run.finds.crit.isSure).toBe(false)
  })
})

describe("the nail in the sky", () => {
  /** Strikes a foe that hangs there, in the air. */
  const strikeUp = (finds: readonly FindName[]) => {
    const run = fieldWith(finds)
    const foe = putFoe(run, CELL, { kind: "puddlewick" })
    lift(run)
    const hits: boolean[] = []
    let steps = 0
    while (!run.hero.isGrounded && steps < 400) {
      foe.y = run.hero.y
      foe.vy = 0
      foe.x = run.hero.x + CELL
      const isReady = run.hero.move === "free" && steps < 200
      const events = play(run, { attack: isReady, right: true }, 1)
      for (const event of events) {
        if (event.type === "foeHit") hits.push(!!event.isCrit)
      }
      steps += 1
    }
    return { run, hits, steps }
  }

  it("holds up whoever goes on hitting, and lets go in the end", () => {
    const { run, hits, steps } = strikeUp(["skyNail"])
    const without = strikeUp([])
    expect(hits.length).toBeGreaterThan(without.hits.length + 1)
    expect(steps).toBeLessThan(400)
    expect(run.hero.isGrounded).toBe(true)
  })

  it("has all hits after the first crit, until the floor", () => {
    const { hits, run } = strikeUp(["skyNail"])
    expect(hits[0]).toBe(false)
    expect(hits.slice(1).every(Boolean)).toBe(true)
    play(run, {}, 2)
    expect(run.finds.crit.isSure).toBe(false)
  })

  it("does nothing on the floor", () => {
    const run = fieldWith(["skyNail"])
    const foe = putFoe(run, CELL)
    play(run, { attack: true }, 1)
    playUntil(run, () => lossOf(foe) > 0)
    play(run, {}, 5)
    expect(run.hero.y).toBe(FLOOR)
    expect(run.finds.crit.isSure).toBe(false)
  })

  it("doesn't stand in the way of a plunge", () => {
    const run = fieldWith(["skyNail"])
    const foe = putFoe(run, 0)
    plungeDown(run)
    expect(lossOf(foe)).toBeGreaterThan(0)
    // Thrown up by it, the next hit is one that counts.
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 2)
    expect(run.finds.crit.isSure).toBe(true)
  })

  it("calls down lightning with each further hit", () => {
    const bolts = (finds: readonly FindName[]) =>
      strikeUp(finds).run.finds.restsUntil.sockThunder ?? 0
    expect(bolts(["sockThunder"])).toBe(0)
    expect(bolts(["skyNail", "sockThunder"])).toBeGreaterThan(0)
  })

  it("lets one stay up with whom the moon holds", () => {
    const { run, hits } = strikeUp(["skyNail", "moonInABucket"])
    expect(hits.filter(Boolean).length).toBeGreaterThan(1)
    expect(run.hero.isGrounded).toBe(true)
  })
})
