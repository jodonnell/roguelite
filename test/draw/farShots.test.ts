import { expect, test } from "vitest"
import { createCamera } from "@/src/draw/camera"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { middleOf } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { foesOf } from "../sim/look"
import { play, runIn } from "../sim/play"

const WIDE = SCREEN_COLUMNS * 3
const HALL = [
  "#".repeat(WIDE),
  ...Array.from({ length: SCREEN_ROWS - 3 }, () => `#${".".repeat(WIDE - 2)}#`),
  `#....@${".".repeat(WIDE - 7)}#`,
  "#".repeat(WIDE),
].join("\n")
const KINDS: readonly FoeName[] = ["sloshpot", "omnibus", "biter", "leaflet"]

test.each(KINDS)(
  "the camera has come to a %s while it winds up, and before it strikes",
  (kind) => {
    const run = runIn(HALL)
    const { hero } = run
    hero.safeSteps = 1e6
    const wide = WIDE * 60
    foesOf(run).push(
      ...[0.3, 0.45, 0.6, 0.75].map((part, i) =>
        createFoe(kind, i, wide * part, hero.y),
      ),
    )
    const camera = createCamera()
    const moods = new Map<number, string>()
    let begun = 0
    // To and fro through the whole hall, past all of them.
    for (let step = 0; step < 2400; step += 1) {
      const isBack = step % 1200 > 600
      play(run, { right: !isBack, left: isBack }, 1)
      camera.step(run)
      const { x, y, scale } = camera.at(1)
      for (const foe of foesOf(run)) {
        const isNew = moods.get(foe.id) !== foe.mood
        moods.set(foe.id, foe.mood)
        // It has only just begun by then.
        const isWinding = foe.mood === "windup" && foe.moodSteps === 25
        if (!isWinding && (!isNew || foe.mood !== "strike")) continue
        begun += 1
        const at = middleOf(foe)
        expect(Math.abs(at.x - x)).toBeLessThan(STAGE_WIDTH / 2 / scale)
        expect(Math.abs(at.y - y)).toBeLessThan(STAGE_HEIGHT / 2 / scale)
      }
    }
    expect(begun).toBeGreaterThan(4)
  },
)
