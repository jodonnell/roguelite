import { createKnack } from "@/src/sim/knack"
import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { weaponsOf } from "@/src/sim/weapons/rack"
import { play, runIn } from "../play"

/*
 * In one room the last foe could be where hardly any blow got to it, and nobody knew
 * what to do. Now whoever is beside or under such a foe can hurt it.
 */

const alone = (room: RoomName, kind: FoeName, x: number, y: number) => {
  const run = runIn(rooms[room].picture)
  const foe = createFoe(kind, 900, x, y)
  foe.isGrounded = true
  Object.assign(run.rooms[run.at], { foes: [foe] })
  return { run, foe }
}
const putHero = ({ hero }: Run, x: number, y: number, facing: 1 | -1) => {
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: 0, facing })
  hero.isGrounded = true
}

describe("the tower that counts blows", () => {
  const { marks, grid } = readPicture(rooms.pendulumLoft)
  const moon = marks.find(({ mark }) => mark === "k")!
  const under = grid.map((cells) => cells[Math.floor(moon.x / CELL)])
  const floor = under.indexOf("solid", moon.y / CELL) * CELL

  it.each(Object.keys(heroes) as HeroName[])(
    "has its moon hang where the %s hits it from the floor with each of its weapons",
    (hero) => {
      const heir = { name: "Wren", hero, quirk: "storyteller" } as const
      for (const weapon of [null, ...weaponsOf(hero)]) {
        const isHit = [0, 60, 110, 170].some((aside) =>
          [2, 8, 14].some((swingAt) => {
            const { run, foe } = alone(
              "pendulumLoft",
              "moonbob",
              moon.x,
              moon.y,
            )
            run.heir = heir
            run.weapon = weapon
            run.stats = statsOf(heir, {}, { weapon })
            run.hero.knack = createKnack(hero, run.stats)
            Object.assign(foe, { mood: "rest", moodSteps: 0 })
            putHero(run, moon.x - aside, floor, 1)
            const { health } = foe
            play(run, { jump: true, up: true }, swingAt)
            play(run, { jump: true, up: true, attack: true }, 30)
            // The bees of the keeper have a way to fly.
            play(run, {}, 90)
            return foe.health < health
          }),
        )
        expect(isHit, `${weapon}`).toBe(true)
      }
    },
  )
})
