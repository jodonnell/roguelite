import { describe, expect, it } from "vitest"
import { type Cloud, createCloud } from "@/src/sim/flour"
import { type Foe, type Mood, setMood } from "@/src/sim/foes/foe"
import { heftOf, panX, panY } from "@/src/sim/foes/hundredwightHeft"
import { WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { ledgesOn, tallOf } from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { waitsOf } from "@/src/sim/heroes/styles/miller"
import { bookIn } from "@/src/sim/record"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { begin, inFight } from "../foes/duetStage"
import { facingHim, freeSide, him, scalesOf } from "../foes/weighing"
import { atBoss, play, playUntil } from "../play"
import { alone, knackIn, put } from "./arena"

/* What a boom of the miller's does to those who are too heavy to be thrown by it. */

/** A handful that is lit, and goes up in the next step. */
const lit = (run: Run, x: number, y: number): Cloud => {
  const knack = knackIn(run, "miller")
  knack.thrown += 1
  const cloud = createCloud(knack.thrown, { x, y, vx: 0, vy: 0 })
  Object.assign(cloud, { reach: cloud.fullReach, fuse: 1 })
  knack.clouds.push(cloud)
  return cloud
}
const isUp = (run: Run) => knackIn(run, "miller").clouds.length === 0

const inHallOf = (lord: RoomName) => {
  const run = atBoss(lord, {
    heir: { name: "Oda", hero: "miller", quirk: "storyteller" },
    stats: heroes.miller.stats,
  })
  run.hero.safeSteps = 1e6
  return run
}
const first = (run: Run): Foe => run.rooms[run.at].foes[0]

describe("a boom in the face of a lord", () => {
  const atHen = (mood: Mood) => {
    const run = inHallOf("dryingLoft")
    const hen = first(run)
    playUntil(run, () => hen.safeSteps === 0 && hen.mood === "windup")
    hen.attack = "swoop"
    setMood(hen, mood)
    if (mood === "strike") playUntil(run, () => hen.moodSteps > 8)
    const { health } = hen
    // Behind her, which is where most are that she has flown into.
    const back = hen.x - hen.facing * 60
    lit(run, back, hen.y - hen.height / 2)
    playUntil(run, isUp)
    return { hen, lost: health - hen.health }
  }

  it("knocks her out of the air, if she is at it", () => {
    const { hen } = atHen("strike")
    expect([hen.mood, hen.attack]).toEqual(["rest", "batted"])
    expect(atHen("windup").hen.mood).toBe("windup")
  })

  it("is as hard as a great one then", () => {
    expect(atHen("strike").lost).toBeGreaterThan(atHen("windup").lost * 2)
  })

  it("stops who can be stopped", () => {
    const run = inFight(1, "miller")
    const bellows = begin(run, "huffkin", "barge", 24 * CELL)
    Object.assign(run.hero, { x: 3 * CELL, safeSteps: 1e6 })
    playUntil(run, () => bellows.mood === "strike" && bellows.moodSteps > 4)
    lit(run, bellows.x, bellows.y - 60)
    playUntil(run, isUp)
    expect([bellows.mood, bellows.attack]).toEqual(["rest", "flat"])
  })

  it("knots a sleeve that grabs at him, if the cuff is in it", () => {
    const grabs = (aside: number) => {
      const run = inHallOf("topDrawer")
      play(run, {}, WAKE_STEPS + 2)
      const lord = first(run)
      const { left: x, y } = ledgesOn(tallOf(lord))[1]
      const sleeve = { side: 1, x: x + 5 * CELL, y: y - 20, holds: 0 } as const
      // He grabs as far as there, wherever he had felt for the hero before.
      lord.tall = { ...tallOf(lord), sleeve, meets: x }
      lord.attack = "grabs"
      setMood(lord, "strike")
      lit(run, sleeve.x + aside, sleeve.y - 20)
      playUntil(run, isUp)
      return tallOf(lord).gasps > 0
    }
    expect(grabs(0)).toBe(true)
    expect(grabs(-9 * CELL)).toBe(false)
  })

  it("is heard by the one who writes all down", () => {
    const run = inHallOf("recordHall")
    playUntil(run, () => bookIn(run) !== undefined)
    playUntil(run, () => first(run).safeSteps === 0)
    lit(run, run.hero.x + 9 * CELL, run.hero.y - 60)
    playUntil(run, isUp)
    play(run, {}, run.freeze + 1)
    const lines = bookIn(run)?.lines ?? []
    expect(lines.some(({ blows }) => blows.length > 0)).toBe(true)
  })
})

describe("the scales of the weigh house", () => {
  const thrown = (how: (run: Run, x: number, y: number) => void) => {
    const run = facingHim(0, "miller")
    run.hero.safeSteps = 1e6
    const scales = scalesOf(run)
    const side = freeSide(run)
    how(run, panX(scales, side), panY(scales, side))
    play(run, {}, 30)
    return heftOf(him(run)).isUp || him(run).attack === "over"
  }

  it("throw him up, if flour goes up over the free pan", () => {
    expect(thrown((run, x, y) => lit(run, x, y - 70))).toBe(true)
    expect(thrown((run, x, y) => lit(run, x, y - 9 * CELL))).toBe(false)
  })
})

it("throws up the Hundredwight, if he shakes the free pan that he stands in", () => {
  const up = (charge: number) => {
    const run = facingHim(0, "miller")
    const { hero } = run
    const [x, y] = [
      panX(scalesOf(run), freeSide(run)),
      panY(scalesOf(run), freeSide(run)),
    ]
    Object.assign(hero, {
      x,
      y,
      vx: 0,
      vy: 0,
      isGrounded: true,
      safeSteps: 1e6,
    })
    play(run, { attack: true }, 20)
    hero.charge = charge
    play(run, {}, 30)
    return heftOf(him(run)).isUp || him(run).attack === "over"
  }
  expect(up(1000)).toBe(true)
  expect(up(waitsOf(heroes.miller.stats).heave)).toBe(false)
})

it("is no harder for those whom it throws, whatever they are at", () => {
  const lost = (mood: Mood) => {
    const run = alone("miller")
    const foe = put(run, "candleback", 6)
    setMood(foe, mood)
    const { health } = foe
    lit(run, foe.x, foe.y - 40)
    playUntil(run, isUp)
    return health - foe.health
  }
  expect(lost("strike")).toBe(lost("idle"))
})
