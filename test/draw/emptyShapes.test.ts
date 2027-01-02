import { expect, it } from "vitest"
import { leaveOutEmpty } from "@/src/draw/emptyShapes"

const createSystem = () => {
  const drawn: unknown[][] = []
  const system = {
    draw(...args: unknown[]) {
      drawn.push(args)
      return system
    },
  }
  return { system, drawn }
}

it("draws nothing for a shape that has shrunk to nothing", () => {
  const { system, drawn } = createSystem()
  leaveOutEmpty(system)
  system.draw("triangle-list", 0, 4860)
  expect(drawn).toEqual([])
})

it("draws all else as before, and all of it where no size is given", () => {
  const { system, drawn } = createSystem()
  leaveOutEmpty(system)
  system.draw("triangle-list", 6, 12)
  system.draw("triangle-list")
  expect(drawn).toEqual([["triangle-list", 6, 12], ["triangle-list"]])
})
