import { describe, expect, it } from "vitest"
import { ALL, type FoeGlass } from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { foes } from "@/src/sim/foes"

const kinds = Object.keys(foes) as (keyof typeof foes)[]
/** What a mood shows may be split by attacks: "windup toll". */
const has = ({ poses }: FoeGlass, mood: string) =>
  Object.keys(poses).some((name) => name.split(" ")[0] === mood)

describe.each(kinds)("the glass of a %s", (kind) => {
  const glass = foeGlasses[kind]
  const parts = Object.entries(glass.parts)

  it("has a pose for each mood", () => {
    for (const mood of ["idle", "windup", "strike", "rest"]) {
      expect(has(glass, mood), mood).toBe(true)
    }
  })

  it("moves only parts that it has", () => {
    const names = [ALL, ...parts.map(([name]) => name)]
    for (const { pose } of Object.values(glass.poses)) {
      expect(names).toEqual(expect.arrayContaining(Object.keys(pose)))
    }
  })

  it("fastens parts to those before them", () => {
    parts.forEach(([, { on }], i) => {
      if (on) expect(parts.slice(0, i).map(([name]) => name)).toContain(on)
    })
  })
})
