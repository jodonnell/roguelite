import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { isOpen } from "@/src/sim/foes/opening"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { createBot, LEVELS } from "@/test/bot/bot"
import { interrupt } from "@/src/sim/trinkets/startle"
import { walkIn } from "@/test/bot/unhurt"

/*
 * What holds for the fights with these lords, in each step of them: a blow counts in
 * full, and for more only while the lord lies open. None does the same thing again and again.
 */
const LORDS: readonly FoeName[] = [
  "bridegone",
  "eiderdowager",
  "hundredwight",
  "insomniarch",
  "notarantula",
  "stenotaph",
  "tallboyar",
]
const STEPS = 1200
const MOST_IN_A_ROW = 2

describe.each(LORDS)("%s", (name) => {
  it("feels each blow in full, and has more than one thing to do", () => {
    const { guards, softness } = kindOf(name)
    expect(guards).toBeUndefined()
    const run = walkIn(name, "bellguard", 3)
    const foe = run.rooms[run.at].foes.find(({ kind }) => kind === name)
    if (!foe) throw new Error(`No ${name} is there`)
    const bot = createBot(run, LEVELS.beginner, { random: 9 })
    const did: string[] = []
    const wrong = new Set<string>()
    for (let i = 0; i < STEPS && foe.health > 0; i += 1) {
      run.hero.health = run.stats.health
      const before = `${foe.mood} ${foe.attack}`
      const { moodSteps } = foe
      stepRun(run, bot.input())
      const soft = softness?.(foe) ?? 1
      // What opens it up may have been the last thing in this step.
      if (soft < 1 || (soft > 1 && !isOpen(foe, run)))
        wrong.add(`${foe.attack} ${foe.mood}: ${soft}`)
      const isNew =
        before !== `${foe.mood} ${foe.attack}` || foe.moodSteps < moodSteps
      if (foe.mood === "windup" && isNew) did.push(foe.attack)
    }
    expect([...wrong]).toEqual([])
    const isSame = (i: number) =>
      did.slice(i, i + MOST_IN_A_ROW + 1).every((one) => one === did[i])
    for (let i = 0; i + MOST_IN_A_ROW < did.length; i += 1)
      expect(isSame(i), did.join(" ")).toBe(false)
  })

  it("begins anew after something has broken off what it was about to do", () => {
    const run = walkIn(name, "bellguard", 3)
    const foe = run.rooms[run.at].foes.find(({ kind }) => kind === name)
    if (!foe) throw new Error(`No ${name} is there`)
    const bot = createBot(run, LEVELS.beginner, { random: 9 })
    const playUntilWindup = () => {
      for (let i = 0; i < STEPS && foe.mood !== "windup"; i += 1) {
        run.hero.health = run.stats.health
        stepRun(run, bot.input())
      }
      expect(foe.mood).toBe("windup")
    }
    for (let time = 0; time < 4; time += 1) {
      playUntilWindup()
      interrupt(run, foe)
      expect(foe.mood).not.toBe("windup")
    }
  })
})
