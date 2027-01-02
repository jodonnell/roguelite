import { createFoesView } from "@/src/draw/foes"
import { createFlashes } from "@/src/draw/flashes"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "@/test/sim/play"

const ROW = ".".repeat(96)
const FLOOR = 16 * 60
/** Three screens wide. */
const HALL = `
${Array.from({ length: 15 }, () => ROW).join("\n")}
....@${".".repeat(91)}
${"#".repeat(96)}
${"#".repeat(96)}
`

/** Tells of foes at these places whether they are drawn, seen from here. */
const draw = (
  kind: "biter" | "notarantula",
  from: number,
  places: number[],
) => {
  const run = runIn(HALL)
  run.rooms[run.at].foes = places.map((x, i) => createFoe(kind, i, x, FLOOR))
  const foes = createFoesView(
    createFlashes({ flashes: 1 }),
    () => null,
    () => ({ x: from, y: 0, scale: 1 }),
  )
  foes.step(run)
  foes.draw(run, 1)
  return foes.view.getChildrenByLabel("foe", true).map(({ visible }) => visible)
}

describe("the foes of a large room", () => {
  it("are only drawn where they may be seen", () => {
    const places = [500, STAGE_WIDTH * 2.5]
    expect(draw("biter", 0, places)).toEqual([true, false])
    expect(draw("biter", STAGE_WIDTH * 2, places)).toEqual([false, true])
  })

  it("are drawn a little before the picture gets to them", () => {
    expect(draw("biter", 0, [STAGE_WIDTH + 100])).toEqual([true])
  })

  it("are always drawn if they are lords", () => {
    expect(draw("notarantula", 0, [STAGE_WIDTH * 2.5])).toEqual([true])
  })
})
