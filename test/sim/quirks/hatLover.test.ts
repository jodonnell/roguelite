import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { hatLover } from "@/src/sim/quirks/hatLover"
import { launch } from "@/src/sim/shots"
import { paperDart } from "@/src/sim/spells/paperDart"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

describe("someone who is fond of hats", () => {
  const wearing = (count: number) => {
    const run = runWith("hatLover")
    play(run, {}, 1)
    if (run.odd.hats) {
      run.odd.hats.worn = Array.from({ length: count }, (): FoeName => "biter")
    }
    return { run, foe: calmFoe(run) }
  }
  const countOf = ({ odd }: ReturnType<typeof runWith>) => odd.hats?.worn.length

  const fell = (count: number) => {
    const { run, foe } = wearing(count)
    Object.assign(foe, { x: run.hero.x + 120, health: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, () => run.rooms[run.at].foes.length === 0)
    return run
  }

  it("puts on the hat of a foe that falls, up to a limit", () => {
    expect(countOf(fell(0))).toBe(1)
    expect(countOf(fell(3))).toBe(4)
    const most = countOf(fell(30))
    expect(most).toBe(30)
  })

  it("gets more gold the more hats there are", () => {
    expect(goldAround(fell(10))).toBeGreaterThan(goldAround(fell(0)))
  })

  it("loses half of them to a hit", () => {
    const { run, foe } = wearing(6)
    foe.x = run.hero.x
    playUntil(run, ({ hero }) => hero.move === "hurt")
    expect(countOf(run)).toBe(3)
  })

  it("loses none to a foe that is held or dazed, nor as a paper dart", () => {
    const meets = (change: (run: Run, foe: Foe) => void) => {
      const { run, foe } = wearing(8)
      // Over the head, where only the hats are.
      Object.assign(foe, {
        x: run.hero.x,
        y: run.hero.y - run.hero.height - 40,
      })
      foe.vy = 0
      change(run, foe)
      hatLover.step?.(run)
      return countOf(run)
    }
    expect(meets(() => {})).toBe(7)
    expect(meets((_, foe) => (foe.heldSteps = 50))).toBe(8)
    expect(meets((_, foe) => (foe.dazedSteps = 50))).toBe(8)
    expect(meets((run) => paperDart.cast(run))).toBe(8)
  })

  it("loses only a hat to what meets the hats", () => {
    const { run } = wearing(8)
    const { health } = run.hero
    launch(run, {
      look: "chip",
      size: 20,
      damage: 5,
      gravity: 0,
      x: run.hero.x + 100,
      y: run.hero.y - run.hero.height - 90,
      vx: -9,
      vy: 0,
    })
    play(run, {}, 30)
    expect(countOf(run)).toBe(7)
    expect(run.hero.health).toBe(health)
    expect(run.shots).toEqual([])
  })
})
