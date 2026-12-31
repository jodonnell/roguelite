import { expect, it } from "vitest"
import { launch } from "@/src/sim/shots"
import { runIn } from "../sim/play"
import { forecast, see } from "./forecast"

it("changes nothing in the run by thinking ahead", () => {
  const run = runIn(`
################
#..............#
#..............#
#.@.......b....#
################
`)
  const [foe] = run.rooms[run.at].foes
  launch(run, {
    look: "hoot",
    size: 46,
    damage: 5,
    gravity: 0,
    x: foe.x - 100,
    y: foe.y,
    vx: 8,
    vy: 0,
    isFriendly: false,
  })
  const [shot] = run.shots
  const sight = see(run)
  const [thought] = sight.shots
  thought.struck.push(foe.id)
  expect(shot.struck).toEqual([])
  forecast(run, { sight, steps: 40, path: new Map(), overlooked: new Set() })
  expect(shot.struck).toEqual([])
})
