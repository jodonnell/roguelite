import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import {
  BRISK_STEPS,
  CRACK_STEPS,
  stenotaph,
  WAKE_STEPS,
} from "@/src/sim/foes/stenotaph"
import { ATTACKS, crossAt, ruleOf } from "@/src/sim/foes/stenotaphAttacks"
import {
  clerkOf,
  hear,
  isLeaning,
  SENTENCE,
  SENTENCE_STEPS,
  setClerk,
} from "@/src/sim/foes/stenotaphMind"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { bookIn, ECHO_STEPS, foldOf } from "@/src/sim/record"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { usualDamage } from "@/src/sim/stats"
import { harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  him,
  standBy,
  strikeAndGo,
  told,
  untilHeard,
  wait,
} from "./taking"

const NAMES = Object.keys(heroes) as HeroName[]
/** Near enough for any weapon, beside his body. */
const NEAR = 118

const isIn = (attack: string, mood: string) => (run: Run) =>
  him(run).attack === attack && him(run).mood === mood

/** Beats him until the next page is turned, and waits for that. */
const turnTo = (run: Run, cracks: number) => {
  while (him(run).cracks < cracks) {
    Object.assign(him(run), {
      health: stenotaph.health * (1 - 0.25 * (him(run).cracks + 1)),
    })
    him(run).moodSteps = -10_000
    play(run, {}, 1)
    playUntil(run, () => him(run).attack !== "crack")
  }
  wait(run)
}

/** What he loses by a word that was once a blow so many times as hard as usual. */
const lostByWord = (times: number) => {
  const run = facingHim()
  const damage = usualDamage(run.stats) * times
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

  it.each(["swing", "knack", "find"] as const)(
    "is stone: a %s hardly gets through",
    (kind) => {
      const run = facingHim()
      hurtFoe(run, him(run), 100, 1, { kind })
      expect(stenotaph.health - him(run).health).toBeLessThan(25)
    },
  )

  it("is stone for a blow that no guard would stop, too", () => {
    const run = facingHim()
    hurtFoe(run, him(run), 100, 1, { kind: "knack", isMighty: true })
    expect(stenotaph.health - him(run).health).toBeLessThan(25)
  })

  it.each(NAMES)("rocks when the blow of a %s comes back to him", (hero) => {
    const run = facingHim(hero)
    strikeAndGo(run, -NEAR)
    const { health } = him(run)
    const heard = told(untilHeard(run))
    expect(heard).toContain("caught")
    expect(health - him(run).health).toBeGreaterThan(20)
  })

  it("is open to every blow while he rocks, and then stands again", () => {
    const run = facingHim()
    strikeAndGo(run, -NEAR)
    untilHeard(run)
    const { health } = him(run)
    const { yields } = stenotaph
    hurtFoe(run, him(run), 20, 1, { kind: "swing" })
    const taken = health - him(run).health
    him(run).attack = "ready"
    expect(taken).toBeGreaterThan(20 * (yields?.(him(run), "swing") ?? 1) * 4)
    him(run).attack = "caught"
    playUntil(run, () => him(run).attack === "ready", {}, 200)
  })

  /** Says a word to him now, as he waits or in the middle of something. */
  const catchHim = (isBusy: boolean) => {
    const run = facingHim()
    if (isBusy) begin(run, "cross")
    hear(him(run), run, { word: 20, fromX: 0, isOwn: false })
    return run
  }

  it("leans over if he is caught in the middle of something, and is open for longer", () => {
    const [rocking, leaning] = [false, true].map((isBusy) => {
      const run = catchHim(isBusy)
      const { health } = him(run)
      hurtFoe(run, him(run), 20, 1, { kind: "swing" })
      const lost = health - him(run).health
      let steps = 0
      play(run, {}, 400, () => {
        steps += 1
        return him(run).attack !== "caught"
      })
      return { steps, lost }
    })
    expect(leaning.steps).toBeGreaterThan(1.5 * rocking.steps)
    expect(leaning.lost).toBeGreaterThan(1.5 * rocking.lost)
  })

  it("writes nothing down once he has lost the page", () => {
    const run = catchHim(true)
    standBy(run, -NEAR)
    playUntil(run, () => him(run).moodSteps > SENTENCE_STEPS)
    const { health } = run.hero
    play(run, { attack: true }, 1)
    play(run, {}, 5)
    expect(him(run).attack).toBe("caught")
    expect(bookIn(run)?.lines).toEqual([])
    playUntil(run, () => him(run).attack !== "caught", {}, 200)
    wait(run)
    play(run, {}, ECHO_STEPS + 20)
    expect(run.hero.health).toBe(health)
  })

  it("listens again to what is struck as soon as he stands", () => {
    const run = catchHim(true)
    playUntil(run, () => him(run).attack !== "caught", {}, 200)
    wait(run)
    strikeAndGo(run, -NEAR)
    expect(told(untilHeard(run))).toContain("caught")
  })

  it("hears nothing where he isn't any more", () => {
    const run = facingHim()
    strikeAndGo(run, -NEAR)
    him(run).x += 500
    const { health } = him(run)
    play(run, {}, ECHO_STEPS + 20)
    expect(him(run).health).toBe(health)
  })

  it("loses more if he is caught in the middle of something", () => {
    const [idle, busy] = [false, true].map((isBusy) => {
      const run = facingHim()
      strikeAndGo(run, -NEAR)
      if (isBusy) {
        begin(run, "cross")
        him(run).moodSteps = -10_000
      }
      const { health } = him(run)
      untilHeard(run)
      return health - him(run).health
    })
    expect(busy).toBeGreaterThan(idle)
  })

  /** What he feels of a word that he hears now. */
  const feels = (run: Run) => {
    const { health } = him(run)
    him(run).clerk = { ...clerkOf(him(run)), deaf: 0 }
    hear(him(run), run, { word: 20, fromX: 0, isOwn: false })
    return health - him(run).health
  }

  it("tips over further with each word of a whole sentence", () => {
    const run = facingHim()
    const first = feels(run)
    expect(isLeaning(him(run))).toBe(false)
    for (let i = 1; i < SENTENCE; i += 1) {
      play(run, {}, 12)
      expect(feels(run)).toBeCloseTo(first)
      expect(isLeaning(him(run))).toBe(true)
    }
    // Nobody makes him listen for longer than that.
    play(run, {}, 12)
    expect(feels(run)).toBeLessThan(first / 2)
  })

  it("loses the page after one sentence", () => {
    const run = facingHim()
    feels(run)
    playUntil(run, () => him(run).moodSteps > SENTENCE_STEPS)
    expect(him(run).attack).toBe("caught")
    expect(feels(run)).toBeLessThan(1)
  })

  it("hardly listens to what is only said again", () => {
    const run = facingHim()
    const first = feels(run)
    expect(him(run).attack).toBe("caught")
    playUntil(run, () => him(run).attack === "ready", {}, 200)
    wait(run)
    expect(feels(run)).toBeLessThan(first / 2)
    expect(him(run).attack).not.toBe("caught")
  })

  it("stays on his guard against somebody who never stops talking", () => {
    const run = facingHim()
    const foe = him(run)
    feels(run)
    playUntil(run, () => foe.attack === "ready", {}, 200)
    const caught = () => foe.attack === "caught"
    const word = { word: 1, fromX: foe.x - 1, isOwn: false }
    for (let i = 0; i < 40 && !caught(); i += 1) {
      play(run, {}, 10)
      run.hero.health = 1e4
      hear(foe, run, word)
    }
    expect(caught()).toBe(false)
    play(run, {}, 200, () => foe.mood === "idle" && clerkOf(foe).wary === 0)
    hear(foe, run, word)
    expect(caught()).toBe(true)
  })

  it("can soon be caught again in the middle of something", () => {
    const run = facingHim()
    feels(run)
    playUntil(run, () => him(run).attack === "ready", {}, 200)
    wait(run)
    play(run, {}, 200, () => clerkOf(him(run)).wary < 40)
    begin(run, "cross")
    play(run, {}, 2)
    feels(run)
    expect(him(run).attack).toBe("caught")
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
    const wide = { left: 0, right: 2000, top: 0, bottom: 1000 }
    run.hero.safeSteps = 99
    const line = { hero: run.hero, blows: [wide], weight: 1, his: null }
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

  it("rules one line to jump over, and one to stay under", () => {
    for (const turns of [0, 1]) {
      const run = facingHim()
      begin(run, "rule")
      him(run).turns = turns
      playUntil(run, isIn("rule", "strike"))
      const [, line] = harmsOf(him(run))
      const stands = boxOf(run.hero)
      const isLow = ruleOf(him(run)) === "low"
      expect(overlaps(line, stands)).toBe(isLow)
      const jump = run.stats.jumpSpeed ** 2 / 2
      if (isLow) expect(stands.bottom - line.top).toBeLessThan(jump / 2)
    }
  })

  it("flings ink all around the hero", () => {
    const run = facingHim()
    begin(run, "blots")
    playUntil(run, () => run.shots.length > 0)
    const ways = run.shots.map(({ vx }) => vx)
    expect(new Set(ways).size).toBe(ways.length)
  })
})

describe("the pages of the Stenotaph", () => {
  it("are turned as he cracks, and nobody is hurt meanwhile", () => {
    const run = facingHim()
    him(run).health = stenotaph.health * 0.66
    play(run, {}, 1)
    expect(him(run).attack).toBe("crack")
    const { health } = him(run)
    for (let i = 0; i < CRACK_STEPS - 3; i += 1) {
      hurtFoe(run, him(run), 50, 1)
      play(run, {}, 1)
    }
    expect(him(run).health).toBe(health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("print the second time on the other side of the fold", () => {
    const run = facingHim()
    turnTo(run, 1)
    expect(bookIn(run)?.isMirrored).toBe(true)
    const fold = foldOf(run)
    him(run).x = fold + 400
    Object.assign(run.hero, { x: fold - 400 - NEAR, y: him(run).y, vx: 0 })
    run.hero.facing = 1
    play(run, { attack: true }, 1)
    expect(told(untilHeard(run))).toContain("caught")
  })

  it("take down his own words in the end, and those hit him hardest", () => {
    const run = facingHim()
    turnTo(run, 2)
    const foe = him(run)
    expect(bookIn(run)).toMatchObject({ isMirrored: false, hasHis: true })
    const { x } = foe
    run.hero.x = x + 260
    begin(run, "stamp")
    playUntil(run, isIn("stamp", "rest"))
    // He stays where he came down, and so does nobody else.
    foe.moodSteps = -10_000
    run.hero.x = x - 500
    const { health } = foe
    expect(told(untilHeard(run))).toContain("own word")
    expect(health - foe.health).toBeGreaterThan(40)
  })
})

describe("the castle, which lies awake and watches", () => {
  const cakesIn = ({ rooms: all, at }: Run) =>
    all[at].loot.filter(({ look }) => look === "cake").length

  it("lets a cake fall for each page that is turned", () => {
    const run = facingHim()
    turnTo(run, 1)
    expect(cakesIn(run)).toBe(1)
  })

  it("has none for one who dawdles, until the next page", () => {
    const run = facingHim()
    setClerk(him(run), { paged: BRISK_STEPS })
    turnTo(run, 1)
    expect(cakesIn(run)).toBe(0)
    turnTo(run, 2)
    expect(cakesIn(run)).toBe(1)
  })
})

describe("each thing that the Stenotaph does", () => {
  it.each(Object.keys(ATTACKS))("ends by itself: %s", (attack) => {
    const run = facingHim()
    run.hero.safeSteps = 10_000
    // Out of the way of what he reads out.
    him(run).x = CELL * 3
    run.hero.x = foldOf(run) - CELL
    begin(run, attack)
    playUntil(run, isIn(attack, "rest"), {}, 200)
    playUntil(run, () => him(run).attack === "ready", {}, 200)
  })

  it("leaves the hero whole if it goes where nothing is", () => {
    const run = facingHim()
    setMood(him(run), "windup")
    expect(run.hero.health).toBe(run.stats.health)
  })
})
