import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import {
  BRISK_STEPS,
  CRACK_STEPS,
  stenotaph,
  WAKE_STEPS,
} from "@/src/sim/foes/stenotaph"
import {
  ATTACKS,
  crossAt,
  LEAPS_APART,
  ruleOf,
  WRITES_STEPS,
} from "@/src/sim/foes/stenotaphAttacks"
import { isWriting, setClerk } from "@/src/sim/foes/stenotaphMind"
import { isOpen } from "@/src/sim/foes/opening"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bookIn, ECHO_STEPS, foldOf } from "@/src/sim/record"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { usualDamage } from "@/src/sim/stats"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  him,
  standBy,
  strikeAndGo,
  takesNotes,
  told,
  untilHeard,
  wait,
} from "./taking"

const NAMES = Object.keys(heroes) as HeroName[]
/** Near enough for any weapon, beside his body. */
const NEAR = 118

const isIn = (attack: string, mood: string) => (run: Run) =>
  him(run).attack === attack && him(run).mood === mood

/** Him on a later page, with nothing to do yet. */
const onPage = (cracks: number) => {
  const run = facingHim()
  while (him(run).cracks < cracks) {
    him(run).health = stenotaph.health * (1 - 0.34 * (him(run).cracks + 1))
    setClerk(him(run), { was: him(run).health })
    play(run, {}, 1)
    playUntil(run, () => him(run).attack !== "crack")
  }
  wait(run)
  run.hero.health = run.stats.health
  return run
}

/** What he loses by a word that was once a blow so many times as hard as usual. */
const lostByWord = (times: number) => {
  const run = facingHim()
  const damage = usualDamage(run.stats) * times
  takesNotes(run, "reads")
  hitIn(run, boxOf(him(run)), () => damage, { kind: "knack", struck: [] })
  standBy(run, 700)
  play(run, {}, 1)
  const { health } = him(run)
  untilHeard(run)
  return health - him(run).health
}

describe("the Stenotaph", () => {
  it("is hurt more by a word that was once a great blow", () => {
    expect(lostByWord(1)).toBeGreaterThan(0)
    expect(lostByWord(3)).toBeGreaterThan(1.3 * lostByWord(1))
    // But nobody gets through this in one blow.
    expect(lostByWord(50)).toBeLessThan(2 * lostByWord(1))
  })

  it("writes in the middle of a hall of his own", () => {
    const run = atHim()
    play(run, {}, 2)
    expect(rooms.recordHall.kind).toBe("boss")
    expect(Math.abs(him(run).x - foldOf(run))).toBeLessThan(him(run).width / 2)
  })

  it("only writes at first, and nothing harms the hero or him", () => {
    const run = atHim()
    for (let i = 0; i < WAKE_STEPS - 5; i += 1) {
      play(run, {}, 1)
      hurtFoe(run, him(run), 50, 1)
      expect(him(run).mood).toBe("idle")
    }
    expect(him(run).health).toBe(stenotaph.health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("looks up at once for somebody who doesn't wait", () => {
    const run = atHim()
    playUntil(run, () => him(run).attack === "ready", { attack: true }, 20)
  })

  it.each(["swing", "knack", "find"] as const)("feels all of a %s", (kind) => {
    const run = facingHim()
    hurtFoe(run, him(run), 100, 1, { kind })
    expect(stenotaph.health - him(run).health).toBeGreaterThanOrEqual(100)
  })

  it.each(NAMES)(
    "leans over when the blow of a %s comes back to him",
    (hero) => {
      const run = facingHim(hero)
      strikeAndGo(run, -NEAR)
      const { health } = him(run)
      const heard = told(untilHeard(run))
      expect(heard).toContain("caught")
      expect(health - him(run).health).toBeGreaterThan(20)
    },
  )

  it("feels each blow more while he leans over, and then stands again", () => {
    const lost = (run: Run) => {
      const { health } = him(run)
      hurtFoe(run, him(run), 20, 1, { kind: "swing" })
      return health - him(run).health
    }
    const standing = lost(facingHim())
    const run = facingHim()
    strikeAndGo(run, -NEAR)
    untilHeard(run)
    expect(lost(run)).toBeGreaterThan(1.5 * standing)
    playUntil(run, () => him(run).attack === "ready", {}, 200)
  })

  it("takes down nothing but what is done as he writes", () => {
    const run = facingHim()
    standBy(run, -NEAR)
    play(run, { attack: true }, 1)
    play(run, {}, 20)
    takesNotes(run, "reads")
    run.hero.x = 200
    const { health } = him(run)
    play(run, {}, 2 * ECHO_STEPS)
    expect(him(run).health).toBe(health)
  })

  it("draws a line under it if there is nothing to read out", () => {
    for (const isStruck of [false, true]) {
      const run = facingHim()
      if (isStruck) strikeAndGo(run, -NEAR)
      else takesNotes(run, "reads")
      playUntil(run, () => him(run).mood === "windup")
      expect(him(run).attack).toBe(isStruck ? "reads" : "rule")
    }
  })

  it("goes to whoever is far away before he writes of them", () => {
    for (const [away, next] of [
      [-200, "notes"],
      [-800, "stamp"],
    ] as const) {
      const run = facingHim()
      standBy(run, away)
      him(run).attack = "ready"
      setMood(him(run), "idle")
      setClerk(him(run), { row: ["notes", "reads"] })
      playUntil(run, () => him(run).attack !== "ready")
      expect(him(run).attack).toBe(next)
      playUntil(run, () => isWriting(him(run)))
    }
  })

  it("is as open to a blow as he writes as ever", () => {
    const run = facingHim()
    takesNotes(run, "reads")
    for (let i = 0; i < WRITES_STEPS - 5; i += 1) {
      play(run, {}, 1)
      expect(him(run).safeSteps).toBe(0)
      expect(him(run).mood).toBe("idle")
    }
  })

  /** Blows from his feet, in the middle of an attack, or as he gives time for them. */
  const staysThere = (attack: string) => {
    const run = facingHim()
    standBy(run, -NEAR)
    him(run).attack = attack
    for (let i = 0; i < 8; i += 1) {
      hurtFoe(run, him(run), 5, 1, { kind: "swing" })
      play(run, {}, run.freeze + 3)
    }
    him(run).attack = "ready"
    setMood(him(run), "idle")
    playUntil(run, () => him(run).mood === "windup")
    return run
  }

  it("falls over on whoever strikes on and on, but not as he is out of breath", () => {
    expect(him(staysThere("cross")).attack).toBe("flop")
    expect(him(staysThere("tired")).attack).not.toBe("flop")
  })

  it("lies flat and open if nobody is under him, and else gets up", () => {
    const lies = (isUnder: boolean) => {
      const run = staysThere("cross")
      const { health } = run.hero
      playUntil(run, () => him(run).moodSteps > 50)
      if (!isUnder) standBy(run, -500)
      playUntil(run, isIn("flop", "rest"))
      expect(run.hero.health < health).toBe(isUnder)
      return isOpen(him(run), run)
    }
    expect(lies(false)).toBe(true)
    expect(lies(true)).toBe(false)
  })

  it("isn't reached by an echo that the hero is in the way of", () => {
    const run = facingHim()
    strikeAndGo(run, -NEAR)
    standBy(run, -NEAR)
    const { health } = him(run)
    play(run, {}, 2 * ECHO_STEPS, () => {
      Object.assign(run.hero, { x: him(run).x - NEAR, vx: 0 })
      return him(run).mood === "rest"
    })
    expect(him(run).health).toBe(health)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("hears nothing where he isn't any more", () => {
    const run = facingHim()
    strikeAndGo(run, -NEAR)
    him(run).x += 500
    const { health } = him(run)
    play(run, {}, ECHO_STEPS + 20)
    expect(him(run).health).toBe(health)
  })

  it("comes down where the hero was as he jumped", () => {
    const run = facingHim()
    begin(run, "stamp")
    playUntil(run, isIn("stamp", "strike"))
    const { x } = run.hero
    run.hero.safeSteps = 99
    play(run, { right: x < foldOf(run), left: x > foldOf(run) }, 1)
    playUntil(run, isIn("stamp", "rest"))
    expect(Math.abs(him(run).x - x)).toBeLessThan(him(run).width / 2)
    expect(him(run).y).toBe(run.hero.y)
  })

  it("comes up to a ledge as well", () => {
    const run = facingHim()
    const ledge = { x: 7 * CELL, y: 13 * CELL }
    Object.assign(run.hero, ledge)
    begin(run, "stamp")
    playUntil(run, isIn("stamp", "rest"))
    expect(him(run).y).toBe(ledge.y)
  })

  it("falls out of the air if a word meets him there", () => {
    const run = facingHim()
    run.hero.x = him(run).x + 500
    begin(run, "stamp")
    playUntil(run, isIn("stamp", "strike"))
    play(run, {}, 12)
    const floor = run.hero.y
    expect(him(run).y).toBeLessThan(floor)
    const record = run.rooms[run.at].pieces[0]
    const { book } = record
    if (!book) throw new Error("There is no book")
    // The hero isn't in the way of it.
    const wide = { left: 0, right: run.hero.x - 100, top: 0, bottom: 1000 }
    run.hero.safeSteps = 99
    const line = {
      hero: run.hero,
      blows: [wide],
      weight: 1,
      his: null,
      isTold: true,
    }
    record.book = {
      ...book,
      lines: Array.from({ length: ECHO_STEPS }, () => line),
    }
    play(run, {}, 1)
    expect(him(run).attack).toBe("caught")
    record.book = { ...book, lines: [] }
    playUntil(run, () => him(run).y === floor, {}, 40)
    expect(him(run).attack).toBe("caught")
  })

  it("crosses out the place where the hero was, and nothing beside it", () => {
    const run = facingHim()
    standBy(run, 420)
    begin(run, "cross")
    playUntil(run, isIn("cross", "strike"))
    const [, ...strokes] = harmsOf(him(run))
    expect(strokes).toEqual(crossAt(him(run).aimX, him(run).aimY))
    expect(strokes.some((box) => overlaps(box, boxOf(run.hero)))).toBe(true)
  })

  it("is hit at the pen that he holds up, which harms nobody", () => {
    const run = facingHim()
    standBy(run, -420)
    begin(run, "cross")
    playUntil(run, () => him(run).moodSteps > 50)
    const body = boxOf(him(run))
    const pen = boxesOf(him(run)).find(({ bottom }) => bottom < body.top)
    if (!pen) throw new Error("He holds nothing up")
    const { health } = him(run)
    hitIn(run, pen, () => 20, { kind: "knack", struck: [] })
    expect(him(run).health).toBeLessThan(health)
    expect(harmsOf(him(run)).some((box) => overlaps(box, pen))).toBe(false)
  })

  it("harms nobody by standing there as he writes", () => {
    const run = facingHim()
    begin(run, "cross")
    playUntil(run, () => him(run).moodSteps > 40)
    standBy(run, 0)
    const { health } = run.hero
    Object.assign(him(run), { aimX: 300, aimY: 300 })
    play(run, {}, 25)
    expect(run.hero.health).toBe(health)
  })

  it("rules one line to jump over, and then one to stay under", () => {
    const run = facingHim()
    for (const line of ["low", "high"]) {
      begin(run, "rule")
      playUntil(run, isIn("rule", "strike"))
      const [, box] = harmsOf(him(run))
      const stands = boxOf(run.hero)
      expect(ruleOf(him(run))).toBe(line)
      expect(overlaps(box, stands)).toBe(line === "low")
      const jump = run.stats.jumpSpeed ** 2 / 2
      if (line === "low") expect(stands.bottom - box.top).toBeLessThan(jump / 2)
      wait(run)
    }
  })
})

describe("the pages of the Stenotaph", () => {
  it("are turned as he cracks, and he is hurt meanwhile, but not the hero", () => {
    const run = facingHim()
    him(run).health = stenotaph.health * 0.6
    play(run, {}, 1)
    expect(him(run).attack).toBe("crack")
    const { health } = him(run)
    for (let i = 0; i < CRACK_STEPS - 3; i += 1) {
      hurtFoe(run, him(run), 1, 1)
      play(run, {}, 1)
    }
    expect(him(run).health).toBeLessThan(health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  /** Strikes him as he writes, and is there or not as he goes off. */
  const goesOff = (isThere: boolean) => {
    const run = onPage(1)
    standBy(run, -NEAR)
    const spot = run.hero.x
    takesNotes(run, "stamp")
    play(run, { attack: true }, 1)
    run.hero.safeSteps = 1e6
    playUntil(run, isIn("stamp", "windup"))
    run.hero.x = isThere ? spot : spot + 800
    playUntil(run, isIn("stamp", "strike"))
    play(run, {}, 1)
    run.hero.x = 200
    return told(play(run, {}, ECHO_STEPS))
  }

  it("have him go off before it is read out, unless he is drawn back to it", () => {
    expect(goesOff(false)).not.toContain("caught")
    expect(goesOff(true)).toContain("caught")
  })

  /** Two leaps of his, to these places, and whether his own echo gets him. */
  const leapsTwice = (first: number, second: number) => {
    const run = onPage(2)
    const foe = him(run)
    foe.attack = "ready"
    setMood(foe, "idle")
    setClerk(foe, { row: ["stamp", "cross", "stamp"] })
    run.hero.safeSteps = 1e6
    const all: string[] = []
    for (let i = 0; i < 2 * LEAPS_APART; i += 1) {
      const isFirst = clerkRow(run) > 0
      run.hero.x = isFirst ? first : second
      all.push(...told(play(run, {}, 1)))
    }
    return { all, run }
  }
  const clerkRow = (run: Run) => him(run).clerk?.row.length ?? 0

  it("are about himself in the end, and he can be had to leap into that", () => {
    expect(leapsTwice(500, 500).all).toContain("own word")
    expect(leapsTwice(400, 1400).all).not.toContain("own word")
  })

  it("say nothing of the hero in the end", () => {
    const run = onPage(2)
    begin(run, "stamp")
    setClerk(him(run), { isOfHim: true })
    play(run, { attack: true }, 1)
    play(run, {}, 20)
    const { lines = [] } = bookIn(run) ?? {}
    expect(lines.some(({ blows, isTold }) => isTold && blows.length > 0)).toBe(
      false,
    )
  })
})

describe("the castle, which lies awake and watches", () => {
  const cakesIn = ({ rooms: all, at }: Run) =>
    all[at].loot.filter(({ look }) => look === "cake").length

  it("lets a cake fall for each page that is turned", () => {
    expect(cakesIn(onPage(1))).toBe(1)
  })

  it("has none for one who dawdles", () => {
    const run = facingHim()
    setClerk(him(run), { paged: BRISK_STEPS })
    him(run).health = stenotaph.health * 0.6
    play(run, {}, 2)
    expect(him(run).cracks).toBe(1)
    expect(cakesIn(run)).toBe(0)
  })
})

describe("each thing that the Stenotaph does", () => {
  it.each(Object.keys(ATTACKS))("ends by itself: %s", (attack) => {
    const run = facingHim()
    run.hero.safeSteps = 10_000
    him(run).x = CELL * 3
    run.hero.x = foldOf(run) - CELL
    begin(run, attack)
    playUntil(run, isIn(attack, "rest"), {}, 200)
    playUntil(run, () => him(run).attack === "ready", {}, 200)
  })

  it("is told for long enough, and for as long on his last page", () => {
    for (const attack of Object.keys(ATTACKS)) {
      const [first, last] = [facingHim(), onPage(2)].map((run) => {
        begin(run, attack)
        let steps = 0
        while (him(run).mood === "windup") {
          play(run, {}, 1)
          steps += 1
        }
        return steps
      })
      expect(first).toBeGreaterThan(0.8 * STEPS_PER_SECOND)
      expect(last).toBe(first)
    }
  })

  it("leaves the hero whole if it goes where nothing is", () => {
    const run = facingHim()
    setMood(him(run), "windup")
    expect(run.hero.health).toBe(run.stats.health)
  })
})
