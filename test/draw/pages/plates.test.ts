import { MOST_PANES } from "@/src/draw/glass/sheet"
import { cutPlate } from "@/src/draw/pages/paintPlate"
import { type PlateName, plates } from "@/src/draw/pages/plates"

describe.each(Object.keys(plates) as PlateName[])("the page %s", (name) => {
  let cut: ReturnType<typeof cutPlate>
  beforeAll(() => {
    cut = cutPlate(name)
  })

  it("has no more panes than can be told apart", () => {
    expect(cut.panes.list.length).toBeLessThan(MOST_PANES)
  })

  it("has something to be seen in each of its groups", () => {
    const seen = new Set(cut.groupOf.slice(1))
    expect(cut.groups.filter((_, number) => !seen.has(number))).toEqual([])
  })
})
