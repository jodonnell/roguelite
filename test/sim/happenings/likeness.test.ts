import { describe, expect, it } from "vitest"
import type { Scene } from "@/src/sim/happenings/happening"
import { POSES } from "@/src/sim/happenings/likeness"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { cameOf, hasGift, jump, untilOver, witness } from "./stage"

type Pose = (typeof POSES)[number]

const pose = (run: Run, what: Pose) => {
  if (what === "jumps") jump(run)
  else if (what === "strikes") play(run, { attack: true }, 2)
}

/** Sits for all three pictures, and does this for each that is held up. */
const sit = (run: Run, scene: Scene, answer: (asked: Pose) => Pose) => {
  for (let round = 0; round < POSES.length; round += 1) {
    const isAsked = () => scene.part === "holds" && scene.counts.round === round
    playUntil(run, isAsked)
    play(run, {}, 40)
    pose(run, answer(POSES[scene.counts.pose]))
    playUntil(run, () => scene.part !== "holds")
  }
  untilOver(run)
}

describe("the easel that paints whoever comes by", () => {
  it("flatters one who does as the picture does", () => {
    const { run, scene } = witness("likeness")
    const { health } = run.stats
    sit(run, scene, (asked) => asked)
    expect(cameOf(run, "likeness")).toBe("flattering")
    expect(run.stats.health).toBeGreaterThan(health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("makes a fright of one who doesn't, which is of use too", () => {
    const { run, scene } = witness("likeness")
    const { damage } = run.stats
    sit(run, scene, (asked) => (asked === "jumps" ? "strikes" : "jumps"))
    expect(hasGift(run, "frightful")).toBe(true)
    expect(run.stats.damage).toBeGreaterThan(damage)
  })

  it("never asks for the same twice in a row", () => {
    for (let seed = 1; seed < 6; seed += 1) {
      const { run, scene } = witness("likeness", { seed })
      const asked: number[] = []
      sit(run, scene, (one) => {
        asked.push(POSES.indexOf(one))
        return one
      })
      expect(asked[1]).not.toBe(asked[0])
      expect(asked[2]).not.toBe(asked[1])
    }
  })
})
