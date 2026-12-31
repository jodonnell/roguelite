import { MOST_PANES } from "@/src/draw/glass/sheet"
import { paintPlate } from "@/src/draw/pages/paintPlate"
import { type PlateName, plates } from "@/src/draw/pages/plates"

describe.each(Object.keys(plates) as PlateName[])("the page %s", (name) => {
  const { count, groups, groupOf } = paintPlate(name)

  it("has no more panes than can be told apart", () => {
    expect(count).toBeLessThan(MOST_PANES)
  })

  it("has something to be seen in each of its groups", () => {
    const seen = new Set(groupOf.slice(1))
    expect(groups.filter((_, number) => !seen.has(number))).toEqual([])
  })
})
