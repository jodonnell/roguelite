import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { hundredwight } from "@/src/sim/foes/hundredwight"
import { ATTACKS } from "@/src/sim/foes/hundredwightAttacks"
import {
  flip,
  heftOf,
  himIn,
  MEET_FORCE,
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

  it("is iron while he is on his feet", () => {
    const run = facingHim()
    const { health } = him(run)
    hurtFoe(run, him(run), 100, 1, { kind: "swing" })
    expect(health - him(run).health).toBeLessThan(25)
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

  // The witch has to hold down for a while before she comes down with her staff.
  const quick = NAMES.filter((name) => name !== "foxglove")
  it.each(quick)("turns over if a %s takes him by surprise", (hero) => {
    for (const cracks of [1, 2]) {
      const run = facingHim(cracks, hero)
      begin(run, "ounces")
      plungeInto(run, freeSide(run), HIGH - CELL)
      expect(him(run).attack).toBe("thrown")
      playUntil(run, isDown)
      expect(isOver(run)).toBe(true)
    }
  })

  it("only hops if a small blow finds him at rest", () => {
    const run = facingHim(1)
    plungeInto(run, freeSide(run), 2 * CELL)
    playUntil(run, isDown)
    expect(isOver(run)).toBe(false)
  })

  it("reels after a small hop, and is no iron until he stands", () => {
    const run = facingHim(1)
    plungeInto(run, freeSide(run), 2 * CELL)
    playUntil(run, isDown)
    expect(him(run).attack).toBe("reels")
    expect(lostTo(run, 20)).toBeGreaterThanOrEqual(20)
    // Else the hero comes down in the pan again, and turns him over.
    run.hero.x = 16 * CELL
    playUntil(run, () => him(run).attack !== "reels")
    expect(lostTo(run, 20)).toBeLessThan(10)
  })

  it("goes over, however small the second blow is that finds him reeling", () => {
    const run = facingHim(1)
    plungeInto(run, freeSide(run), 2 * CELL)
    playUntil(run, isDown)
    // The hero has to get up first, and the pans have to come to rest.
    play(run, {}, 15)
    plungeInto(run, freeSide(run), 2 * CELL)
    playUntil(run, isDown)
    expect(isOver(run)).toBe(true)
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

  it.each(["heave", "leap", "hang"])(
    "reels whenever he has come down from his %s, and can be struck then",
    (attack) => {
      const after = (cracks: number) => {
        const run = facingHim(cracks)
        begin(run, attack)
        playUntil(run, () => isUp(run))
        playUntil(run, () => isDown(run))
        expect(lostTo(run, 20)).toBeGreaterThanOrEqual(20)
        return him(run).attack
      }
      for (const cracks of [0, 1, 2]) expect(after(cracks)).toBe("reels")
    },
  )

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

  it.each(Object.keys(ATTACKS))("can be kept from his %s", (attack) => {
    const run = facingHim(2)
    begin(run, attack)
    const events = plungeInto(run, freeSide(run), HIGH)
    expect(him(run).attack).toBe("thrown")
    expect(told(events)).toContain("thrown")
  })

  it("holds on to the chains while he isn't up to anything", () => {
    const run = facingHim()
    him(run).attack = "ready"
    him(run).mood = "idle"
    him(run).moodSteps = -10_000
    const events = plungeInto(run, freeSide(run), HIGH)
    expect(told(events)).toContain("holds on")
    playUntil(run, isDown)
    expect(isOver(run)).toBe(false)
  })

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
    slam(scalesOf(run), freeSide(run), MEET_FORCE)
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
      slam(scalesOf(run), freeSide(run), MEET_FORCE)
      expect(told(play(run, {}, 200, isDown))).toContain("met")
    },
  )

  it("isn't met by a pan that was only touched", () => {
    const run = facingHim(2)
    begin(run, "leap")
    playUntil(run, () => isUp(run))
    slam(scalesOf(run), freeSide(run), MEET_FORCE - 1)
    expect(told(play(run, {}, 200, isDown))).not.toContain("met")
  })

  it("gets up with a heave, so that nobody stays for too long", () => {
    const run = facingHim()
    plungeInto(run, freeSide(run), HIGH)
    playUntil(run, () => isOver(run))
    playUntil(run, () => !isOver(run))
    expect(him(run)).toMatchObject({ attack: "heave", mood: "windup" })
  })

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
