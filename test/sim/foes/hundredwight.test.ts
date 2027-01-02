import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { hundredwight } from "@/src/sim/foes/hundredwight"
import { ATTACKS } from "@/src/sim/foes/hundredwightAttacks"
import {
  flip,
  heftOf,
  himIn,
  ouncesIn,
  panX,
  panY,
  scalesIn,
  sideOf,
  slam,
  TRAVEL,
  WAKE_STEPS,
} from "@/src/sim/foes/hundredwightHeft"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { rooms } from "@/src/sim/rooms"
import { sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  freeSide,
  him,
  holdOver,
  plungeInto,
  scalesOf,
  told,
  wait,
} from "./weighing"

const NAMES = Object.keys(heroes) as HeroName[]
const isUp = (run: Run) => heftOf(him(run)).isUp
const isOver = (run: Run) => him(run).attack === "over"
const isDown = (run: Run) => !isUp(run)
/** About as far as a jump from the perch gets above the pan that hangs high. */
const HIGH = 4 * CELL
/** From here any weapon gets to him. */
const NEAR = 170

/** What a blow of so much does to him now. */
const lostTo = (run: Run, damage: number) => {
  const { health } = him(run)
  hurtFoe(run, him(run), damage, 1, { kind: "swing" })
  return health - him(run).health
}

/** The highest that he gets from now on. */
const highest = (run: Run) => {
  let top = him(run).y
  play(run, {}, 200, () => {
    top = Math.min(top, him(run).y)
    return isDown(run)
  })
  return top
}

describe("the Hundredwight", () => {
  it("falls back into a pan if something stops him in the air", () => {
    const run = facingHim(2)
    begin(run, "leap")
    playUntil(run, () => isUp(run) && him(run).vy > -23)
    // As the last word does, which lets him get up again.
    him(run).dazedSteps = 20
    playUntil(run, () => him(run).dazedSteps === 0)
    let fastest = 0
    playUntil(run, () => {
      fastest = Math.max(fastest, him(run).vy)
      return isDown(run)
    })
    // In one step he would be there at once, and nobody could see it.
    expect(fastest).toBeLessThan(him(run).height / 2)
    playUntil(run, () => him(run).mood === "windup")
  })

  it("sits in the scales of a hall of his own, far from the door", () => {
    const run = atHim()
    play(run, {}, 2)
    expect(rooms.weighHouse.kind).toBe("boss")
    expect(sideOf(him(run).x)).not.toBe(sideOf(run.hero.x))
    expect(him(run).y).toBe(scalesIn(run)?.homeY)
  })

  it("only looks on at first, and nothing harms the hero or him", () => {
    const run = atHim()
    for (let i = 0; i < WAKE_STEPS - 5; i += 1) {
      play(run, {}, 1)
      hurtFoe(run, him(run), 50, 1)
      expect(him(run).mood).toBe("idle")
    }
    expect(him(run).health).toBe(hundredwight.health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("gets up at once for somebody who doesn't wait", () => {
    const run = atHim()
    const way = run.hero.x > him(run).x ? "left" : "right"
    playUntil(run, () => him(run).attack === "ready", { [way]: true }, 60)
  })

  it("feels each blow in full while he is on his feet", () => {
    const run = facingHim()
    const { health } = him(run)
    hurtFoe(run, him(run), 100, 1, { kind: "swing" })
    expect(health - him(run).health).toBeGreaterThanOrEqual(100)
  })

  it.each(NAMES)("is thrown on his back by the plunge of a %s", (hero) => {
    const run = facingHim(0, hero)
    plungeInto(run, freeSide(run), HIGH)
    expect(isUp(run)).toBe(true)
    playUntil(run, isOver)
    const { health } = him(run)
    hurtFoe(run, him(run), 20, 1, { kind: "swing" })
    expect(health - him(run).health).toBeGreaterThanOrEqual(20)
  })

  it.each(NAMES)("lies there until a %s can be with him", (hero) => {
    const run = facingHim(0, hero)
    plungeInto(run, freeSide(run), HIGH)
    // He throws the hero up as he comes down, and that is the way to him.
    const way = Math.sign(him(run).x - run.hero.x)
    playUntil(run, () => isOver(run))
    const isThere = () => Math.abs(run.hero.x - him(run).x) < NEAR
    play(run, { left: way < 0, right: way > 0 }, 200, () => {
      return isThere() || !isOver(run)
    })
    expect(isThere()).toBe(true)
    // It is worth going there: there is time for a blow or two.
    play(run, {}, 25)
    expect(isOver(run)).toBe(true)
  })

  it.each(NAMES)(
    "is thrown over by a %s who just jumps into the pan",
    (hero) => {
      for (const attack of ["ounces", "whirl", "spent"]) {
        const run = facingHim(0, hero)
        const foe = begin(run, attack)
        if (attack === "spent") foe.mood = "rest"
        const side = freeSide(run)
        // From the floor of the perch in the middle, as anybody would.
        Object.assign(run.hero, {
          x: 16 * CELL,
          y: 13 * CELL,
          isGrounded: true,
        })
        play(run, {}, 2)
        const pan = panX(scalesOf(run), side)
        const keys = { jump: true, left: side < 0, right: side > 0 }
        const isThere = () => Math.abs(run.hero.x - pan) < 2 * CELL
        play(run, keys, 40, isThere)
        play(run, {}, 40, () => foe.attack === "thrown")
        expect([attack, foe.attack]).toEqual([attack, "thrown"])
        playUntil(run, () => isOver(run))
      }
    },
  )

  it("comes over to the other pan after that, or for the hook in the end", () => {
    const next = [0, 1, 2].map((cracks) => {
      const run = facingHim(cracks)
      plungeInto(run, freeSide(run), HIGH)
      run.hero.safeSteps = 1e4
      playUntil(run, () => isOver(run))
      playUntil(run, () => him(run).mood === "windup")
      return him(run).attack
    })
    expect(next).toEqual(["leap", "leap", "hang"])
  })

  it("isn't put off by blows alone, however many come in a row", () => {
    const run = facingHim()
    for (let i = 0; i < 20; i += 1) {
      hurtFoe(run, him(run), hundredwight.health * 0.01, 1, { kind: "swing" })
      play(run, {}, 10)
    }
    expect(isOver(run)).toBe(false)
  })

  it("swings his ring at whoever stays at his feet, in every part", () => {
    for (const cracks of [0, 1, 2]) {
      const run = facingHim(cracks)
      const foe = him(run)
      run.hero.safeSteps = 1e6
      Object.assign(foe, { attack: "ready", mood: "idle", moodSteps: 0 })
      foe.turns = 1
      const did: string[] = []
      for (let i = 0; i < 600; i += 1) {
        Object.assign(run.hero, { x: foe.x - 130, y: scalesOf(run).homeY })
        play(run, {}, 1)
        const isNew = foe.mood === "windup" && foe.moodSteps === 1
        if (isNew) did.push(foe.attack)
      }
      expect(did.slice(0, 3)).toContain("whirl")
    }
  })

  it("is out of breath or stuck after a few attacks, and never does one twice running", () => {
    for (const cracks of [0, 1, 2]) {
      const run = facingHim(cracks)
      const foe = him(run)
      run.hero.safeSteps = 1e6
      // Out of the way of his ring.
      run.hero.x = 2 * CELL
      Object.assign(foe, { attack: "ready", mood: "idle", moodSteps: 0 })
      const did: string[] = []
      let wasWindup = false
      playUntil(
        run,
        () => {
          const isWindup = foe.mood === "windup"
          if (isWindup && !wasWindup) did.push(foe.attack)
          wasWindup = isWindup
          return foe.attack === "spent" || foe.attack === "stuck"
        },
        {},
        1500,
      )
      expect(did.length).toBeGreaterThan(0)
      expect(did.length).toBeLessThanOrEqual(4)
      did.forEach((one, i) => expect(one).not.toBe(did[i + 1]))
    }
  })

  it("leaves nothing on the floor that hurts", () => {
    for (const attack of ["heave", "ounces", "whirl", "leap", "hang"]) {
      const run = facingHim(2)
      begin(run, attack, 3)
      run.hero.safeSteps = 1e6
      const lies: string[] = []
      play(run, {}, 300, () => {
        for (const { look, vx, vy, isDown, isFriendly } of run.shots)
          if (!isDown && !isFriendly && vx === 0 && vy === 0) lies.push(look)
        return him(run).mood === "idle"
      })
      // Little ones may lie in a pan. There they hurt nobody.
      expect([attack, ...lies]).toEqual([attack])
    }
  })

  it("goes through the floor beside the scales, and lies open there", () => {
    const run = facingHim(2)
    const foe = begin(run, "hang")
    run.hero.safeSteps = 1e6
    run.hero.x = 3 * CELL
    playUntil(run, () => foe.attack === "stuck")
    play(run, {}, 30, () => foe.y === scalesOf(run).homeY)
    expect(foe.y).toBe(scalesOf(run).homeY)
    expect(run.shots).toEqual([])
    expect(lostTo(run, 20)).toBeGreaterThan(20)
    playUntil(run, () => foe.mood === "windup")
  })

  it.each(NAMES)("hugs a little one that a %s sends home", (hero) => {
    const run = facingHim(0, hero)
    const foe = begin(run, "ounces", 1)
    run.hero.x = foe.x - Math.sign(foe.x - 16 * CELL) * 6 * CELL
    playUntil(run, () => run.shots.length > 0)
    const [ounce] = run.shots
    sendBack(run, ounce)
    expect(told(play(run, {}, 60, () => foe.attack === "hugs"))).toContain(
      "hugs",
    )
    // He is no iron meanwhile, and there is time to come over to him.
    expect(lostTo(run, 20)).toBeGreaterThanOrEqual(20)
    play(run, {}, 45)
    expect(foe.attack).toBe("hugs")
    playUntil(run, () => foe.attack !== "hugs")
  })

  it("only hugs one at a time, and none in the air", () => {
    const run = facingHim(1)
    begin(run, "leap")
    playUntil(run, () => isUp(run))
    hurtFoe(run, him(run), 5, 1, { kind: "shot", look: "ounce" })
    expect(him(run).attack).toBe("leap")
  })

  it("flies the higher the farther the hero has fallen", () => {
    const [low, high] = [2 * CELL, 5 * CELL].map((height) => {
      const run = facingHim(1)
      plungeInto(run, freeSide(run), height)
      return highest(run)
    })
    expect(high).toBeLessThan(low)
  })

  it("is hurt by his own weight, as nobody else is there", () => {
    const run = facingHim()
    const { health } = him(run)
    plungeInto(run, freeSide(run), HIGH)
    playUntil(run, isOver)
    expect(him(run).health).toBeLessThan(health)
  })

  const hands = ["ounces", "whirl", "bowl", "plumb"]
  it.each(Object.keys(ATTACKS))(
    "is thrown out of his %s only if he needs his hands for it",
    (attack) => {
      const run = facingHim(2)
      const foe = begin(run, attack)
      const events = plungeInto(run, freeSide(run), HIGH)
      const isThrown = hands.includes(attack)
      expect(told(events).includes("thrown")).toBe(isThrown)
      expect(told(events).includes("holds on")).toBe(!isThrown)
      expect(foe.attack).toBe(isThrown ? "thrown" : attack)
    },
  )

  it("doesn't get up any sooner if the hero comes down in the other pan", () => {
    const run = facingHim()
    plungeInto(run, freeSide(run), HIGH)
    playUntil(run, () => isOver(run))
    // The pans have come to rest.
    play(run, {}, 40)
    const events = plungeInto(run, freeSide(run), HIGH)
    expect(events).toContainEqual(expect.objectContaining({ what: "slams" }))
    expect(isOver(run)).toBe(true)
  })

  it("flies as he flies, whatever hits him", () => {
    const [plain, hit] = [false, true].map((isHit) => {
      const run = facingHim()
      plungeInto(run, freeSide(run), HIGH)
      play(run, {}, 5)
      if (isHit) hurtFoe(run, him(run), 1, 1)
      return highest(run)
    })
    expect(hit).toBe(plain)
  })

  it.each(NAMES)("throws up a %s in the other pan unharmed", (hero) => {
    const run = facingHim(0, hero)
    const side = freeSide(run)
    begin(run, "heave")
    holdOver(run, side, 10)
    const { homeY } = scalesOf(run)
    let top = homeY
    run.shots = []
    play(run, {}, 160, () => {
      top = Math.min(top, run.hero.y)
      return false
    })
    // Higher than a jump from where the pan hangs.
    const jump = run.stats.jumpSpeed ** 2 / 2
    expect(top).toBeLessThan(homeY - 2 * TRAVEL - jump)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is met by his own pan if the other is struck right before he lands", () => {
    const run = facingHim(1)
    const side = freeSide(run)
    begin(run, "heave")
    playUntil(run, () => isUp(run) && him(run).vy > 0)
    // So that they come down one right after the other.
    const events = [
      ...plungeInto(run, side, 2 * CELL),
      ...play(run, {}, 12, isOver),
    ]
    expect(told(events)).toContain("met")
    expect(isUp(run)).toBe(true)
  })

  it("is met whenever his pan still hangs high as he comes down", () => {
    const run = facingHim(1)
    begin(run, "heave")
    playUntil(run, () => isUp(run) && him(run).vy > -16)
    slam(scalesOf(run), freeSide(run), CELL)
    const met = told(play(run, {}, 40, isDown))
    expect(met).toContain("met")
  })

  it.each(["heave", "leap"])(
    "is met by the pan whenever somebody struck the other during his %s",
    (attack) => {
      const run = facingHim(2)
      begin(run, attack)
      playUntil(run, () => isUp(run))
      play(run, {}, 3)
      slam(scalesOf(run), freeSide(run), CELL)
      expect(told(play(run, {}, 200, isDown))).toContain("met")
    },
  )

  it("sends a wave each way, which can be jumped", () => {
    const run = facingHim()
    const side = freeSide(run)
    begin(run, "heave")
    playUntil(run, () => run.shots.length > 0)
    const scales = scalesOf(run)
    expect(panY(scales, flip(side))).toBeGreaterThan(scales.homeY - CELL / 4)
    expect(run.shots.map(({ vx }) => Math.sign(vx)).sort()).toEqual([-1, 1])
    wait(run)
    const { hero } = run
    Object.assign(hero, { x: panX(undefined, side), y: 17 * CELL })
    const wave = run.shots.find(({ vx }) => vx * side > 0)
    const isNear = () => !!wave && Math.abs(wave.x - hero.x) < 2.5 * CELL
    play(run, {}, 200, isNear)
    play(run, { jump: true }, 60)
    expect(hero.health).toBe(run.stats.health)
  })

  it("swings his ring at who is near, and not at who is on the perch", () => {
    const [near, perched] = [16 * CELL, 13 * CELL].map((y) => {
      const run = facingHim()
      const foe = begin(run, "whirl")
      Object.assign(run.hero, { x: (foe.x + 16 * CELL) / 2 + 60, y })
      if (y < 16 * CELL) run.hero.x = 16 * CELL
      play(run, {}, 80, () => foe.mood === "rest")
      return run.hero.health < run.stats.health
    })
    expect([near, perched]).toEqual([true, false])
  })

  it("throws little ones, and those that lie in a pan make it heavier", () => {
    const [without, withThem] = [false, true].map((hasThem) => {
      const run = facingHim(1)
      const side = freeSide(run)
      if (hasThem) {
        run.hero.safeSteps = 300
        holdOver(run, side, 0)
        begin(run, "ounces", 3)
        playUntil(run, () => ouncesIn(run, side).length > 1)
        wait(run)
      }
      plungeInto(run, side, 3 * CELL)
      return highest(run)
    })
    expect(withThem).toBeLessThan(without)
  })

  it("leans the way that he will leap, wherever the hero is", () => {
    for (const x of [3, 29].map((column) => column * CELL)) {
      const run = facingHim(1)
      const foe = him(run)
      run.hero.safeSteps = 1e6
      Object.assign(foe, { attack: "ready", mood: "idle", moodSteps: 0 })
      foe.heft = { ...heftOf(foe), row: ["leap"] }
      playUntil(run, () => {
        run.hero.x = x
        return foe.mood === "windup"
      })
      expect(foe.attack).toBe("leap")
      expect(foe.facing).toBe(freeSide(run))
    }
  })

  it.each(Object.entries(ATTACKS))(
    "takes his time to wind up for his %s",
    (_, { windupSteps }) => {
      expect(windupSteps / STEPS_PER_SECOND).toBeGreaterThan(0.8)
      expect(windupSteps / STEPS_PER_SECOND).toBeLessThan(1.3)
    },
  )

  it("leaps over into the other pan, and throws up the one that he leaves", () => {
    const run = facingHim(1)
    const side = freeSide(run)
    const foe = begin(run, "leap")
    playUntil(run, () => foe.mood === "rest")
    play(run, {}, 12)
    expect(heftOf(foe).side).toBe(side)
    expect(panY(scalesOf(run), side)).toBeGreaterThan(
      panY(scalesOf(run), freeSide(run)),
    )
  })

  it("hangs on the hook of the moon, open, and then falls on who is below", () => {
    const run = facingHim(2)
    const foe = begin(run, "hang")
    playUntil(run, () => told(run.events).includes("catches"))
    const { health } = foe
    hurtFoe(run, foe, 10, 1, { kind: "swing" })
    expect(health - foe.health).toBeGreaterThanOrEqual(10)
    run.hero.safeSteps = 0
    holdOver(run, heftOf(foe).side, 0)
    const more = play(run, {}, 200, () => foe.mood === "rest")
    expect(told(more)).toContain("slips")
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("harms only as he falls, or by his ring", () => {
    const run = facingHim()
    const foe = him(run)
    Object.assign(run.hero, { x: foe.x, y: foe.y })
    play(run, {}, 5)
    expect(overlaps(boxOf(run.hero), boxOf(foe))).toBe(true)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("cracks twice, and all that he threw is gone", () => {
    const run = facingHim()
    const foe = him(run)
    foe.attack = "ready"
    foe.mood = "idle"
    for (const cracks of [1, 2]) {
      foe.health = hundredwight.health * (cracks === 1 ? 0.6 : 0.3)
      const events = play(run, {}, 5, () => foe.cracks === cracks)
      expect(foe.cracks).toBe(cracks)
      expect(events.some(({ type }) => type === "crack")).toBe(true)
      expect(run.shots).toEqual([])
      expect(foe.safeSteps).toBeGreaterThan(0)
    }
  })

  it("is beaten for good", () => {
    const run = facingHim(2)
    him(run).health = 1
    plungeInto(run, freeSide(run), HIGH)
    playUntil(run, () => run.ending !== null)
    expect(run.ending).toBe("won")
    expect(himIn(run)).toBeUndefined()
  })
})
