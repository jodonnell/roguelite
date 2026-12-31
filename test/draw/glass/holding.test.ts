import { describe, expect, it } from "vitest"
import { characters } from "@/src/draw/glass/characters"
import type { Points } from "@/src/draw/glass/shapes"
import { CELL } from "@/src/sim/grid"
import { rooms, type RoomName } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"

/** From its left to its right, and where it begins, in cells. */
const reachOf = (points: Points) => {
  const across = points.filter((_, i) => i % 2 === 0)
  const down = points.filter((_, i) => i % 2 === 1)
  return {
    from: Math.round(Math.min(...across) / CELL),
    to: Math.round(Math.max(...across) / CELL),
    row: Math.floor(Math.min(...down) / CELL),
  }
}

describe("what a room shows as something that holds", () => {
  const names = (Object.keys(characters) as RoomName[]).filter(
    (name) => characters[name]?.holds,
  )

  it.each(names)("holds in %s", (name) => {
    const { grid } = readPicture(rooms[name])
    const inTheAir: ReturnType<typeof reachOf>[] = []
    characters[name]?.holds?.((points) => {
      const place = reachOf(points)
      const cells = grid[place.row]?.slice(place.from, place.to) ?? []
      if (cells.includes("empty")) inTheAir.push(place)
    }, 1)
    expect(inTheAir).toEqual([])
  })
})
