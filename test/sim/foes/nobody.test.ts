import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { nobody } from "@/src/sim/foes/nobody"
import { ATTACKS, LAST_SIGN } from "@/src/sim/foes/nobodyAttacks"
import {
  boxOfCoat,
  boxOfHand,
  hollowOf,
  LAMP_REACH,
  litPart,
  partsOf,
  setHollow,
} from "@/src/sim/foes/nobodyMind"
import { reachOf } from "@/src/sim/furniture/nobodysLamp"
import { isOpen } from "@/src/sim/foes/opening"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  him,
  lampOf,
  lightAt,
  standBy,
  strikeLamp,
  told,
} from "./underTheBed"

const NAMES = Object.keys(heroes) as HeroName[]

describe("light on something", () => {
  const light = { x: 500, y: 500, reach: 100 }
  const boxAt = (x: number, y: number) => ({
    left: x - 40,
    right: x + 40,
    top: y - 40,
    bottom: y + 40,
  })
  it("falls on all of what is in it, and on nothing that is out of it", () => {
    expect(litPart(boxAt(500, 500), light)).toEqual(boxAt(500, 500))
    expect(litPart(boxAt(700, 500), light)).toBeNull()
    // A corner that only the square around the light would have.
    expect(litPart(boxAt(610, 610), light)).toBeNull()
  })
  it("falls on the near part of what is half in it", () => {
    const lit = litPart(boxAt(600, 500), light)
    expect(lit?.left).toBe(560)
    expect(lit?.right).toBeLessThanOrEqual(600)
  })
})

describe("Nobody", () => {
  it("isn't there where no light falls: no blow meets him", () => {
    const run = facingHim()
    lightAt(run, 400)
    him(run).x = 1500
    play(run, {}, 1)
    const { health } = him(run)
    standBy(run, 1500, -90)
    play(run, { attack: true }, 1)
    play(run, {}, 40)
    hurtFoe(run, him(run), 50, 1)
    expect(him(run).health).toBe(health)
  })

  it.each(NAMES)("can be hurt by %s once light falls on him", (hero) => {
    const run = facingHim(0, hero)
    him(run).x = 1300
    lightAt(run, 1300)
    const { health } = him(run)
    standBy(run, 1300, -120)
    // Her bees have to come after her first.
    play(run, {}, 60)
    play(run, { attack: true }, 1)
    play(run, {}, 90, () => him(run).health < health)
    expect(him(run).health).toBeLessThan(health)
  })

  it("slaps right through a hero who stands in the dark", () => {
    const run = facingHim()
    lightAt(run, 300)
    standBy(run, 1200, 0)
    begin(run, "slap")
    const events = playUntil(run, () => him(run).mood === "rest")
    expect(told(events)).toContain("slaps")
    const hand = hollowOf(him(run)).hands[1]
    expect(overlaps(boxOfHand(hand), boxOf(run.hero))).toBe(true)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("hurts whoever stays where he slaps in the light, and nobody who goes", () => {
    const slapAt = (goes: boolean) => {
      const run = facingHim()
      lightAt(run, 960)
      standBy(run, 960, 0)
      begin(run, "slap")
      playUntil(run, () => him(run).mood === "rest", { right: goes })
      return run.hero.health < run.stats.health
    }
    expect(slapAt(false)).toBe(true)
    expect(slapAt(true)).toBe(false)
  })

  it("is pulled into the light by the glove, if that is struck as it lies there", () => {
    const slaps = (isStruck: boolean) => {
      const run = facingHim()
      const foe = him(run)
      foe.x = 1600
      lightAt(run, 700)
      play(run, {}, 60)
      standBy(run, 700, 0)
      begin(run, "slap")
      run.hero.safeSteps = 1e9
      playUntil(run, () => foe.mood === "rest")
      // There is time to see it, and to turn round.
      play(run, {}, 15)
      expect(partsOf(foe)).toHaveLength(1)
      if (isStruck) hurtFoe(run, foe, 5, 1, { kind: "swing" })
      let isCaught = false
      play(run, {}, 90, () => (isCaught ||= foe.attack === "caught"))
      return isCaught
    }
    expect(slaps(true)).toBe(true)
    expect(slaps(false)).toBe(false)
  })

  it("wipes the floor, and one can jump that", () => {
    const sweepAt = (jumps: boolean) => {
      const run = facingHim()
      lightAt(run, 960)
      standBy(run, 960, 0)
      begin(run, "sweep")
      const isNear = () => {
        const { hands, hand } = hollowOf(him(run))
        const far = Math.abs(hands[hand].x - run.hero.x)
        return him(run).mood === "strike" && far < 260
      }
      playUntil(run, isNear)
      playUntil(run, () => him(run).mood === "rest", { jump: jumps })
      return run.hero.health < run.stats.health
    }
    expect(sweepAt(false)).toBe(true)
    expect(sweepAt(true)).toBe(false)
  })

  it("claps his gloves where the hero is, and one can jump that too", () => {
    const clapAt = (jumps: boolean) => {
      const run = facingHim(2)
      him(run).x = 960
      standBy(run, 960, 0)
      begin(run, "clap")
      playUntil(run, () => him(run).mood === "strike")
      playUntil(run, () => him(run).mood === "rest", { jump: jumps })
      return run.hero.health < run.stats.health
    }
    expect(clapAt(false)).toBe(true)
    expect(clapAt(true)).toBe(false)
  })

  it("sends the lamp to a hero who keeps to the dark", () => {
    const run = facingHim()
    lightAt(run, 960)
    standBy(run, 400, 0)
    him(run).attack = "ready"
    setMood(him(run), "idle")
    const events = playUntil(run, () => him(run).attack === "slap")
    expect(told(events)).toContain("shoves")
    play(run, {}, 30)
    expect(Math.abs(lampOf(run).x - run.hero.x)).toBeLessThan(LAMP_REACH)
  })

  it("is caught by light that falls on his face after a while in the dark", () => {
    const run = facingHim()
    him(run).x = 1500
    lightAt(run, 600)
    play(run, {}, 60)
    lampOf(run).x = 1100
    standBy(run, 1100, -80)
    strikeLamp(run, 1)
    const events = playUntil(run, () => him(run).attack === "caught", {}, 90)
    expect(told(events)).toContain("caught")
    expect(isOpen(him(run), run)).toBe(true)
    // And even in the middle of something.
    expect(him(run).mood).toBe("rest")
  })

  it.each(NAMES)(
    "can't look away before %s has come over from where the lamp was sent",
    (hero) => {
      const run = facingHim(0, hero)
      const foe = him(run)
      foe.x = 1500
      lightAt(run, 700)
      play(run, {}, 60)
      standBy(run, 600, 0)
      run.hero.facing = 1
      lightAt(run, foe.x)
      setHollow(foe, { unseen: 1000 })
      play(run, {}, 1)
      expect(foe.attack).toBe("caught")
      const isThere = () => Math.abs(run.hero.x - foe.x) < 160
      play(run, { right: true }, 300, isThere)
      expect(isThere()).toBe(true)
      expect(foe.attack).toBe("caught")
      // And there is time for more than one blow.
      play(run, {}, 40)
      expect(foe.attack).toBe("caught")
    },
  )

  it("looks away in the end, if nobody comes", () => {
    const run = facingHim()
    him(run).x = 1500
    lightAt(run, 1500)
    setHollow(him(run), { unseen: 1000 })
    standBy(run, 300, 0)
    play(run, {}, 1)
    expect(him(run).attack).toBe("caught")
    playUntil(run, () => him(run).attack !== "caught", {}, 300)
    expect(isOpen(him(run), run)).toBe(false)
  })

  it("can't keep the lamp in a corner where nobody gets behind it", () => {
    const run = facingHim()
    for (const way of [-1, 1]) {
      lightAt(run, SCREEN_WIDTH / 2 + way * 400)
      lampOf(run).vx = way * 15
      play(run, {}, 200)
      const wall = way < 0 ? 0 : SCREEN_WIDTH
      const room = Math.abs(lampOf(run).x - wall) - CELL
      expect(room).toBeGreaterThan(3 * CELL)
    }
  })

  it("has the lamp knocked out of his glove, and into his face", () => {
    const run = facingHim(1)
    him(run).x = 1250
    standBy(run, 760, 0)
    him(run).attack = "ready"
    him(run).mood = "idle"
    him(run).moodSteps = -400
    play(run, {}, 60)
    Object.assign(him(run), { x: 1250, vx: 0 })
    const { health } = him(run)
    strikeLamp(run, 1)
    expect(lampOf(run).state).toBe("loose")
    const events = playUntil(run, () => him(run).attack === "caught", {}, 90)
    expect(told(events)).toContain("in his face")
    expect(him(run).health).toBeLessThan(health)
  })

  it("is hurt by that as much as by the best blows of whoever sent it", () => {
    const run = facingHim(1, "magpie")
    him(run).x = 1100
    standBy(run, 300, 0)
    const { health } = him(run)
    throwAgain(run)
    const { damage, edge } = run.stats
    expect(health - him(run).health).toBeGreaterThan(damage * edge)
  })

  /** The lamp comes flying at his coat once more. */
  const throwAgain = (run: ReturnType<typeof facingHim>) => {
    const { x, y } = him(run)
    const at = { x: x - 200, y: y - 200, vx: 19, vy: -3 }
    Object.assign(lampOf(run), { ...at, state: "loose", steps: 0 })
    return play(run, {}, 12)
  }

  it("turns away from whoever has caught him, on either side", () => {
    const run = facingHim(1)
    him(run).x = 1100
    standBy(run, 300, 0)
    throwAgain(run)
    expect(him(run).attack).toBe("caught")
    for (const side of [-1, 1] as const) {
      standBy(run, him(run).x + side * 200, 0)
      play(run, {}, 2)
      expect(him(run).facing).toBe(-side)
    }
  })

  it("holds the lamp out, and never before his own face", () => {
    const run = facingHim(1)
    him(run).x = 1100
    for (const far of [-60, 60, -260]) {
      standBy(run, him(run).x + far, 0)
      play(run, {}, 90)
      const { x } = lampOf(run)
      expect(Math.abs(x - him(run).x)).toBeGreaterThan(110)
    }
  })

  it("doesn't hide behind the lamp when he takes it off its rail", () => {
    const run = facingHim(0)
    him(run).x = 1000
    standBy(run, 500, 0)
    him(run).health = nobody.health * 0.6
    playUntil(run, () => lampOf(run).state === "held", {}, 200)
    playUntil(run, () => him(run).attack !== "crack", {}, 200)
    const { x } = lampOf(run)
    expect(Math.abs(x - him(run).x)).toBeGreaterThan(110)
  })

  it("has his hands before his face then, and catches the next one", () => {
    const run = facingHim(1)
    him(run).x = 1100
    standBy(run, 300, 0)
    expect(told(throwAgain(run))).toContain("in his face")
    const { health } = him(run)
    expect(told(throwAgain(run))).not.toContain("in his face")
    // He is on his guard, once he has got over it.
    playUntil(run, () => him(run).attack !== "caught")
    expect(told(throwAgain(run))).toContain("takes")
    expect(lampOf(run).state).toBe("held")
    expect(him(run).health).toBe(health)
    // But nobody is that forever.
    play(run, {}, 200)
    him(run).attack = "ready"
    setMood(him(run), "idle")
    expect(told(throwAgain(run))).toContain("in his face")
  })

  it("comes for a lamp that lies about, and that glove can be struck", () => {
    const run = facingHim(1)
    const lamp = lampOf(run)
    Object.assign(lamp, { state: "loose", x: 700, y: 900, vx: 0, vy: 0 })
    standBy(run, 200, 0)
    him(run).x = 1500
    begin(run, "fetch", 0)
    playUntil(run, () => him(run).mood === "strike")
    expect(partsOf(him(run)).length).toBeGreaterThan(0)
    expect(him(run).safeSteps).toBe(0)
    playUntil(run, () => lamp.state === "held")
  })

  it("burns brightly before he strikes in the end, and dimly after it", () => {
    const run = facingHim(2)
    begin(run, "slap")
    playUntil(run, () => him(run).mood === "strike")
    const bright = reachOf(lampOf(run))
    playUntil(run, () => him(run).attack === "ready")
    expect(reachOf(lampOf(run))).toBeLessThan(bright)
  })

  it("takes the lamp, and then swallows it, as he loses heart", () => {
    const run = atHim()
    run.hero.safeSteps = 1e9
    playUntil(run, () => him(run).attack === "ready")
    him(run).health = nobody.health * 0.6
    playUntil(run, () => him(run).cracks === 1 && him(run).attack !== "crack")
    expect(lampOf(run).state).toBe("held")
    him(run).health = nobody.health * 0.3
    playUntil(run, () => him(run).cracks === 2 && him(run).attack !== "crack")
    expect(lampOf(run).state).toBe("inside")
  })

  it("warns before all that he does", () => {
    for (const attack of Object.keys(ATTACKS)) {
      const run = facingHim(attack === "fetch" ? 1 : 0)
      if (attack === "fetch") lampOf(run).state = "loose"
      begin(run, attack)
      let harm = false
      playUntil(run, () => {
        const isWarning = him(run).mood === "windup"
        const isHarmless = nobody.isHarmless?.(him(run))
        harm ||= isWarning && !isHarmless
        return !isWarning
      })
      expect(harm, attack).toBe(false)
      expect(ATTACKS[attack].windupSteps, attack).toBeGreaterThan(24)
    }
  })

  it("takes as long to tell what he is about to do on each of his pages", () => {
    for (const attack of ["slap", "sweep"]) {
      const lasts = [0, 1, 2].map((page) => {
        const run = facingHim(page)
        begin(run, attack)
        let steps = 0
        playUntil(run, () => {
          steps += 1
          return him(run).mood === "strike"
        })
        return steps
      })
      expect(new Set(lasts).size, attack).toBe(1)
      expect(lasts[0], attack).toBeGreaterThanOrEqual(0.8 * 60)
    }
  })

  it("no longer sees where the hero goes once his hat is down", () => {
    const run = facingHim(2)
    standBy(run, 800, 0)
    begin(run, "slap")
    const { windupSteps } = ATTACKS.slap
    const isBlind = () => him(run).moodSteps > windupSteps - LAST_SIGN
    playUntil(run, isBlind)
    const { aim } = hollowOf(him(run))
    playUntil(run, () => him(run).mood === "strike", { right: true })
    expect(run.hero.x).toBeGreaterThan(800)
    expect(hollowOf(him(run)).aim).toEqual(aim)
  })

  it("lifts his glove against the way of the blow before it falls", () => {
    const run = facingHim(2)
    standBy(run, 800, 0)
    begin(run, "slap")
    const highest: number[] = []
    playUntil(run, () => {
      highest.push(hollowOf(him(run)).hands[1].y)
      return him(run).mood === "strike"
    })
    // And it is at its highest when it lets go.
    expect(highest.at(-2)).toBe(Math.min(...highest.slice(0, -1)))
  })

  it("stands beside the hero once he shines, so that both are seen", () => {
    for (const at of [200, 700, SCREEN_WIDTH - 200]) {
      const run = facingHim(2)
      const foe = him(run)
      standBy(run, at, 0)
      playUntil(run, () => {
        Object.assign(run.hero, { x: at, safeSteps: 9 })
        Object.assign(foe, { mood: "idle", attack: "ready", moodSteps: -9 })
        return run.step > 600
      })
      const far = Math.abs(foe.x - at)
      expect(far).toBeGreaterThan(foe.width / 2)
      // He is still near enough to be struck.
      expect(far).toBeLessThan(foe.width * 1.5)
    }
  })

  it("has no body that hurts, or that is met where no part of him is", () => {
    const run = facingHim()
    lightAt(run, 300)
    him(run).x = 1500
    play(run, {}, 1)
    expect(boxesOf(him(run))).toEqual([])
    const [body] = harmsOf(him(run))
    expect(overlaps(body, boxOfCoat(him(run)))).toBe(false)
  })

  it("leaves the run to go on when he is gone, with the way out open", () => {
    const run = facingHim()
    him(run).x = 1300
    lightAt(run, 1300)
    him(run).health = 1
    him(run).cracks = 2
    hurtFoe(run, him(run), 50, 1)
    playUntil(run, () => lampOf(run).state === "free")
    expect(run.rooms[run.at].foes).toEqual([])
    expect(run.ending).toBeNull()
    expect(run.way).toBeNull()
    const [door] = run.rooms[run.at].doors
    const { box } = door
    expect(run.rooms[run.at].grid[box.top / 60][box.left / 60]).toBe("empty")
  })
})
