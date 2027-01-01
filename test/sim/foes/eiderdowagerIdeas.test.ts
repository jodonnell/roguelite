import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { Idea } from "@/src/sim/foes/eiderdowagerIdeas"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { cutShots } from "@/src/sim/stepShots"
import { atBoss, play, playUntil, withIdea } from "../play"

/* What the eiderdowager has thought of, for a family that has beaten her twice. */

const herIn = (run: Run) => run.rooms[run.at].foes[0]
const MIDDLE = SCREEN_WIDTH / 2

/** She has this idea, and is about to do the first of what it brings. */
const thinking = (idea: Idea, hero: HeroName = "bellguard") => {
  const run = atBoss("dryingLoft", {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: { ...heroes[hero].stats },
  })
  withIdea(run, idea)
  run.hero.safeSteps = 1e5
  playUntil(run, () => herIn(run).mood === "windup")
  return { run, her: herIn(run), hero: run.hero }
}
const pieceOf = (run: Run, kind: string) =>
  run.rooms[run.at].pieces.find((piece) => piece.kind === kind)
const isDoing = (her: Foe, attack: string, mood: string) => () =>
  her.attack === attack && her.mood === mood

it("wakes as ever without an idea, however often she was beaten", () => {
  const [known, plain] = [2, 0].map((times) => {
    const run = atBoss("dryingLoft", { beaten: { dryingLoft: times } })
    play(withIdea(run, null), {}, 1)
    return run
  })
  expect(known.random).toBe(plain.random)
  expect(known.rooms[known.at]).toEqual(plain.rooms[plain.at])
})

describe("her elastic", () => {
  const atEnd = (hero?: HeroName) => {
    const all = thinking("elastic", hero)
    all.hero.x = MIDDLE
    playUntil(all.run, isDoing(all.her, "recoil", "windup"))
    return all
  }

  it("pulls her back through the hall after her very first dive", () => {
    const { run, her } = thinking("elastic")
    expect(her.attack).toBe("swoop")
    playUntil(run, isDoing(her, "recoil", "windup"))
    const { x } = her
    playUntil(run, isDoing(her, "recoil", "rest"))
    expect(Math.abs(her.x - x)).toBeGreaterThan(SCREEN_WIDTH / 2)
  })

  /** Jumps as she comes, or stands there. */
  const endures = (name: HeroName, jumps: boolean) => {
    const { run, her, hero } = atEnd(name)
    hero.safeSteps = 0
    let isHurt = false
    for (let i = 0; i < 300 && her.mood !== "rest"; i += 1) {
      const isNear = Math.abs(her.x - hero.x) < 7 * CELL
      const isDue = her.mood === "strike" && isNear
      const keys: Partial<Input> = { jump: jumps && isDue }
      const events = play(run, keys, 1)
      isHurt ||= events.some(({ type }) => type === "heroHurt")
    }
    return !isHurt
  }
  it("hits who only stands there", () => {
    expect(endures("bellguard", false)).toBe(false)
  })
  it.each(Object.keys(heroes) as HeroName[])("is jumped by a %s", (name) =>
    expect(endures(name, true)).toBe(true),
  )

  it("can be cut while it is tight, and then she stays where she is", () => {
    const { run, her, hero } = atEnd()
    play(run, {}, 3)
    expect(strikeFurniture(run, boxOf(hero), [])).toBe(true)
    expect(her.attack).toBe("unstrung")
    expect(her.mood).toBe("rest")
    const { x } = her
    playUntil(run, () => her.mood !== "rest")
    expect(Math.abs(her.x - x)).toBeLessThan(4 * CELL)
  })

  it("is too slack to be cut as she dives", () => {
    const { run, her, hero } = thinking("elastic")
    playUntil(run, isDoing(her, "swoop", "strike"))
    play(run, {}, 20)
    const elastic = pieceOf(run, "elastic")
    strikeFurniture(run, { ...boxOf(hero), left: 0, right: SCREEN_WIDTH }, [])
    expect(elastic?.state).toBe("slack")
    expect(her.attack).toBe("swoop")
  })
})

describe("her sprung floor", () => {
  const lying = (run: Run) =>
    run.shots.filter(({ look, isDown }) => look === "pillow" && isDown)
  /** Her pillows lie there, and she is about to drop. */
  const made = () => {
    const all = thinking("springs")
    all.hero.x = MIDDLE
    playUntil(all.run, isDoing(all.her, "tuck", "windup"))
    playUntil(all.run, ({ shots }) => shots.every(({ isDown }) => isDown))
    return all
  }

  it("keeps her pillows, which harm nobody as they lie there", () => {
    const { run, hero } = made()
    const [pillow] = lying(run)
    hero.safeSteps = 0
    const { health } = hero
    Object.assign(hero, { x: pillow.x, y: pillow.y })
    play(run, {}, 3)
    expect(hero.health).toBe(health)
  })

  it("gets them past the washing, which nobody can hide under", () => {
    const { run, her, hero } = thinking("springs")
    const [sheet] = run.rooms[run.at].pieces
    hero.x = sheet.x
    playUntil(run, isDoing(her, "pillows", "rest"), {}, 400)
    play(run, {}, 30)
    expect(lying(run).length).toBeGreaterThan(1)
    expect(sheet.turn).toBe(0)
  })

  it("throws them up as she drops on it, and at who stands there", () => {
    const { run, her, hero } = made()
    const [pillow] = lying(run)
    playUntil(run, isDoing(her, "tuck", "strike"))
    hero.safeSteps = 0
    const { health } = hero
    playUntil(run, () => {
      Object.assign(hero, { x: pillow.x, vx: 0 })
      return !pillow.isDown
    })
    play(run, {}, 3)
    expect(hero.health).toBeLessThan(health)
    const other = run.shots.find(({ look }) => look === "pillow")
    expect(other?.vy).toBeLessThan(0)
  })

  it("is cleared by a blow, but only a pillow in the air goes back to her", () => {
    const { run, her } = made()
    const [first, second] = lying(run)
    second.x = first.x + 4 * CELL
    cutShots(run, boxOf(first))
    expect(run.shots).not.toContain(first)
    expect(her.attack).toBe("tuck")
    playUntil(run, () => !second.isDown)
    play(run, {}, 6)
    cutShots(run, boxOf(second))
    expect(second.isFriendly).toBe(true)
  })

  it("throws each of them up only once", () => {
    const { run } = made()
    const [pillow] = lying(run)
    playUntil(run, () => !pillow.isDown)
    playUntil(run, () => !run.shots.includes(pillow), {}, 200)
    expect(pillow.isDown).toBe(false)
  })
})
