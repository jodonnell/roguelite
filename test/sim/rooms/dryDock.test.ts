import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { play } from "../play"

const PART = 3

it("lets a hero reach the jackdaw's nest with a jump from the ferry", () => {
  const run = runInRoom("dryDock", "bellguard", 3, PART)
  const room = run.rooms[run.at]
  room.foes = []
  const nest = room.pieces.find(({ kind }) => kind === "jackdawNest")
  const ferry = room.pieces.find(({ kind }) => kind === "airFerry")
  if (!nest || !ferry) throw new Error("Something is missing")
  const { hero } = run
  Object.assign(hero, { x: ferry.homeX, y: ferry.homeY - 1, vy: 0 })
  for (let step = 0; step < 300 && nest.state === ""; step += 1) {
    const isNear = Math.abs(hero.x - nest.homeX) < hero.width * 1.5
    play(run, { jump: isNear, attack: isNear && hero.vy > -6 }, 1)
  }
  expect(nest.state).toBe("empty")
})
