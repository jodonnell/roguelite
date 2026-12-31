import { expect, it } from "vitest"
import { openWay } from "@/src/sim/secrets/open"
import { play, playUntil } from "../play"
import { castleWith, goTo, standAt, told } from "../secrets/hide"

/** Before the great window, in the room behind a room. */
const before = () => {
  const { run, laid } = castleWith("roomBehind")
  openWay(run, laid)
  goTo(run, laid.keptIn)
  const window = run.rooms[run.at].pieces.find(
    ({ kind }) => kind === "greatWindow",
  )
  if (!window) throw new Error("It has no window")
  return { run, window }
}

it("hums once for each time that somebody comes to stand before it", () => {
  const { run, window } = before()
  const hums = () => told(run.events, "greatWindow", "hums")
  standAt(run, window.x, window.y)
  playUntil(run, hums)
  const events = play(run, {}, 90)
  expect(told(events, "greatWindow", "hums")).toBe(false)
  run.hero.x = window.x - 11 * run.hero.width
  play(run, {}, 5)
  run.hero.x = window.x
  playUntil(run, hums)
})
