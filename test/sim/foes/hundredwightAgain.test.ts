import { describe, expect, it } from "vitest"
import type { Direction } from "@/src/sim/body"
import {
  AGAIN_AFTER,
  type Idea,
  ideaFor,
  ideas,
} from "@/src/sim/foes/hundredwightAgain"
import {
  flip,
  heftOf,
  panX,
  panY,
  WAKE_STEPS,
} from "@/src/sim/foes/hundredwightHeft"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { isPlumbUp } from "@/src/sim/foes/hundredwightPlumb"
import { cutShots } from "@/src/sim/stepShots"
import { boxOf } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  freeSide,
  him,
  holdOver,
  scalesOf,
  told,
  wait,
} from "./weighing"

const NAMES = Object.keys(heroes) as HeroName[]

/** He is up, has this idea, and waits for what comes. */
const withIdea = (idea: Idea, cracks = 0, hero?: HeroName) => {
  const run = facingHim(cracks, hero)
  him(run).heft = { ...heftOf(him(run)), idea }
  return run
}
const shotIn = (run: Run, look: "hoop" | "plumb") =>
  run.shots.find((shot) => shot.look === look)
const hoopIn = (run: Run) => shotIn(run, "hoop")
const plumbIn = (run: Run) => shotIn(run, "plumb")

/** He knows the family by now. */
const atHimAgain = (seed: number, beaten = AGAIN_AFTER) => {
  const run = atHim("bellguard", seed)
  run.left = { hasWon: true, beaten: { weighHouse: beaten } }
  play(run, {}, 2)
  return run
}
const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1)

describe("the Hundredwight who has thought about it", () => {
  it("is as he always was in the first two fights", () => {
    for (const beaten of [0, AGAIN_AFTER - 1]) {
      const run = atHimAgain(1, beaten)
      const plain = atHim("bellguard", 1)
      play(plain, {}, 2)
      expect(heftOf(him(run)).idea).toBeUndefined()
      expect(run.random).toBe(plain.random)
      expect(run.shots).toEqual([])
      expect(him(run).purse).toBe(0)
    }
  })

  it("comes with an idea about every second time after that", () => {
    const with_ = SEEDS.filter((seed) => heftOf(him(atHimAgain(seed))).idea)
    expect(with_.length).toBeGreaterThan(SEEDS.length / 4)
    expect(with_.length).toBeLessThan((SEEDS.length * 3) / 4)
  })

  it("has the other idea once he was beaten again", () => {
    expect(ideaFor(AGAIN_AFTER)).not.toBe(ideaFor(AGAIN_AFTER + 1))
  })

  it("has more gold on him then", () => {
    const seed = SEEDS.find((one) => heftOf(him(atHimAgain(one))).idea) ?? 0
    const { purse } = him(atHimAgain(seed))
    expect(purse).toBeGreaterThan(0)
  })

  it.each(Object.keys(ideas) as Idea[])(
    "begins with what is new: %s",
    (idea) => {
      const run = atHim()
      play(run, {}, 1)
      him(run).heft = { ...heftOf(him(run)), idea }
      run.hero.safeSteps = 1000
      playUntil(run, () => him(run).mood === "windup", {}, WAKE_STEPS * 2)
      expect(him(run).attack).toBe(ideas[idea].attack)
    },
  )
})

describe("his ring, when he bowls", () => {
  const bowled = (cracks = 0, hero?: HeroName) => {
    const run = withIdea("bowls", cracks, hero)
    // Out of the way, but on the side that he bowls to.
    run.hero.safeSteps = 10_000
    begin(run, "bowl").facing = freeSide(run)
    playUntil(run, () => !!hoopIn(run))
    wait(run)
    return run
  }

  it("rolls to the wall, and comes back to him", () => {
    const run = bowled()
    const out = Math.sign(hoopIn(run)?.vx ?? 0)
    expect(heftOf(him(run)).isBare).toBe(true)
    playUntil(run, () => Math.sign(hoopIn(run)?.vx ?? 0) === -out)
    const events = playUntil(run, () => !hoopIn(run))
    expect(told(events)).toContain("has his ring")
    play(run, {}, 1)
    expect(heftOf(him(run)).isBare).toBe(false)
  })

  it("isn't swung round him or bowled again while it is out", () => {
    const run = bowled()
    him(run).attack = "ready"
    him(run).mood = "idle"
    him(run).moodSteps = 0
    const done = new Set<string>()
    play(run, {}, 400, () => {
      if (!hoopIn(run)) return true
      if (him(run).mood === "windup") done.add(him(run).attack)
      return false
    })
    expect(done.size).toBeGreaterThan(0)
    expect(done).not.toContain("whirl")
    expect(done).not.toContain("bowl")
  })

  it.each(NAMES)("can be jumped by a %s", (name) => {
    const run = bowled(0, name)
    const hoop = hoopIn(run)
    if (!hoop) throw new Error("There is no ring")
    const { hero } = run
    // On the floor beside the pan, on the way to the wall.
    const x = panX(undefined, freeSide(run)) + freeSide(run) * 250
    Object.assign(hero, { x, y: scalesOf(run).homeY, vx: 0, vy: 0 })
    hero.safeSteps = 0
    const near = Math.abs(hoop.vx) * 14
    play(run, {}, 200, () => Math.abs(hoop.x - x) < near)
    const passes = () => (hoop.x - x) * hoop.vx > hoop.width * Math.abs(hoop.vx)
    play(run, { jump: true }, 60, passes)
    expect(passes()).toBe(true)
    expect(hero.health).toBe(run.stats.health)
  })

  it("trips him if it is struck back, and hurts him as only his own weight does", () => {
    const run = bowled()
    const hoop = hoopIn(run)
    if (!hoop) throw new Error("There is no ring")
    begin(run, "heave")
    const { health } = him(run)
    cutShots(run, boxOf(hoop))
    const events = playUntil(run, () => !hoopIn(run))
    expect(told(events)).toContain("trips")
    expect(health - him(run).health).toBeGreaterThan(20)
    expect(him(run).attack).toBe("thrown")
  })
})

describe("Plumb, who is heavier than he is", () => {
  const withPlumb = (cracks = 0) => {
    const run = withIdea("plumb", cracks)
    playUntil(run, () => isPlumbUp(run))
    return run
  }
  const stand = (run: Run, x: number, y: number) =>
    Object.assign(run.hero, { x, y, vx: 0, vy: 0, isGrounded: true })
  const dropped = (run: Run) => {
    run.hero.safeSteps = 10_000
    begin(run, "plumb")
    return playUntil(run, () => plumbIn(run)?.isDown === false)
  }
  const downAgain = (run: Run) =>
    playUntil(run, () => plumbIn(run)?.isDown === true)

  it("hangs over the hall, and harms nobody", () => {
    const run = withPlumb()
    const plumb = plumbIn(run)
    if (!plumb) throw new Error("Nobody hangs there")
    Object.assign(run.hero, { x: plumb.x, y: plumb.y, vy: 0 })
    play(run, {}, 2)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is held over the hero, and falls on who stays there", () => {
    const run = withPlumb()
    const side = freeSide(run)
    stand(run, panX(undefined, side) + side * 270, scalesOf(run).homeY)
    begin(run, "plumb")
    playUntil(run, () => plumbIn(run)?.isDown === false)
    playUntil(run, () => plumbIn(run)?.isDown === true)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it.each([0, 1, 2])(
    "throws him on his back from the other pan, with %d cracks",
    (cracks) => {
      const run = withPlumb(cracks)
      holdOver(run, freeSide(run), 0)
      dropped(run)
      const events = downAgain(run)
      expect(told(events)).toContain("thrown")
      playUntil(run, () => him(run).attack === "over")
    },
  )

  it("falls on his own head, if one stands beside him", () => {
    const run = withPlumb()
    stand(run, him(run).x, scalesOf(run).homeY)
    dropped(run)
    const { health } = him(run)
    const events = downAgain(run)
    expect(told(events)).toContain("bonked")
    expect(him(run).health).toBeLessThan(health)
  })

  it("shakes the floor if it misses both", () => {
    const run = withPlumb()
    const side = freeSide(run)
    stand(run, panX(undefined, side) + side * 270, scalesOf(run).homeY)
    dropped(run)
    downAgain(run)
    const ways = run.shots.flatMap(({ look, vx }) =>
      look === "wave" ? [Math.sign(vx) as Direction] : [],
    )
    expect(ways.sort()).toEqual([-1, 1])
  })

  it("shakes the floor once the pan is down, so that nobody just looks on", () => {
    const run = withPlumb()
    const side = freeSide(run)
    holdOver(run, side, 0)
    dropped(run)
    downAgain(run)
    expect(run.shots.some(({ look }) => look === "wave")).toBe(false)
    playUntil(run, () => run.shots.some(({ look }) => look === "wave"), {}, 12)
    const scales = scalesOf(run)
    expect(panY(scales, side)).toBeGreaterThan(scales.homeY - 5)
    play(run, {}, 5)
    expect(run.shots.filter(({ look }) => look === "wave").length).toBe(2)
  })

  it("goes along with the pan, and is hauled up again", () => {
    const run = withPlumb()
    const side = freeSide(run)
    holdOver(run, side, 0)
    dropped(run)
    downAgain(run)
    run.hero.x = panX(undefined, flip(side))
    play(run, {}, 3)
    expect(plumbIn(run)?.y).toBe(panY(scalesOf(run), side))
    const low = plumbIn(run)?.y ?? 0
    playUntil(run, () => (plumbIn(run)?.y ?? low) < low / 2)
  })
})
