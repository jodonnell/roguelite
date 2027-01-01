import { expect, it } from "vitest"
import { createRunListener } from "@/src/sound/runCues"
import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import {
  castleWith,
  chaseIt,
  luckWith,
  luckyOf,
  meetIt,
} from "../sim/lucky/chases"

it("hears the feet of the lucky one only while it runs", () => {
  const run = castleWith(luckWith("biter"))
  meetIt(run)
  const lucky = luckyOf(run)
  const listen = createRunListener()
  const heard = { runs: 0, stands: 0 }
  while (lucky.mood !== "pants") {
    chaseIt(run)
    const isRunning = lucky.mood === "flees"
    const feet = listen(run).filter(({ type }) => type === "luckyFoot")
    heard[isRunning ? "runs" : "stands"] += feet.length
  }
  while (lucky.mood === "pants") {
    stepRun(run, NO_INPUT)
    heard.stands += listen(run).filter(
      ({ type }) => type === "luckyFoot",
    ).length
  }
  expect(heard.runs).toBeGreaterThan(20)
  expect(heard.stands).toBe(0)
})
