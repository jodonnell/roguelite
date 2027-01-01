import { afterEach, describe, expect, it } from "vitest"
import { mixColors } from "@/src/draw/between"
import {
  chooseClearWay,
  edgeOfFoes,
  edgeOfHero,
  heldTint,
  holdsBack,
  makeClearer,
} from "@/src/draw/clear"

afterEach(() => {
  chooseClearWay(null)
  makeClearer(false)
})

describe("how nobody gets lost in a fight", () => {
  it("is an edge of light, as long as nothing else is chosen", () => {
    expect(edgeOfHero()).toBe(1)
    expect(holdsBack()).toBe(0)
    chooseClearWay("a")
    expect(edgeOfFoes()).toBe(0)
    expect(holdsBack()).toBe(1)
  })

  it("is both for whoever wants to see danger more clearly", () => {
    makeClearer(true)
    expect(edgeOfHero()).toBe(1)
    expect(holdsBack()).toBe(1)
  })

  it("is neither when it is off", () => {
    chooseClearWay("off")
    makeClearer(true)
    expect(edgeOfFoes()).toBe(0)
    expect(holdsBack()).toBe(0)
  })

  it("leaves things as they are in a room that doesn't hold back", () => {
    expect(heldTint(0)).toBe(0xffffff)
    expect(heldTint(1)).toBeLessThan(0xffffff)
  })

  it("has a color on its way from one to another", () => {
    expect(mixColors("#102030", "#ff2f14", 0)).toBe(0x102030)
    expect(mixColors("#102030", "#ff2f14", 1)).toBe(0xff2f14)
    expect(mixColors("#000000", "#0000ff", 0.5)).toBe(0x80)
  })
})
