import {
  atFrame,
  createHenCamera,
  isSeenWhole,
  viewOfAll,
  WINDOW,
} from "@/src/draw/pages/hen/camera"

const around = (count: number, far: number) =>
  Array.from({ length: count }, (_, i) => {
    const turn = Math.PI * (1 + i / (count - 1))
    return { x: 700 + Math.cos(turn) * far, y: 742 + Math.sin(turn) * far }
  })
const isSeen = ({ x, y }: { x: number; y: number }) =>
  Math.abs(x - WINDOW.x) < WINDOW.width / 2 &&
  y < WINDOW.foot &&
  y > WINDOW.foot - WINDOW.height

describe("how the hen is looked at", () => {
  it("shows all of a small tail, and goes no nearer than it has to", () => {
    const small = viewOfAll(around(7, 300))
    const larger = viewOfAll(around(7, 640))
    expect(small?.zoom).toBeGreaterThan(larger?.zoom ?? Infinity)
    expect(viewOfAll(around(9, 1100))).toBeNull()
  })

  it("always has what is chosen in the window, however large the tail is", () => {
    const camera = createHenCamera()
    const all = around(24, 1100)
    for (const chosen of [...all, ...all.toReversed()]) {
      for (let i = 0; i < 90; i += 1) camera.step(1 / 60, all, chosen)
      expect(isSeenWhole(chosen, camera.now())).toBe(true)
    }
  })

  it("marks within the window what lies beyond it", () => {
    const camera = createHenCamera()
    const all = around(24, 1100)
    camera.step(1, all, { x: 700, y: 742 })
    const cut = all.filter((place) => !isSeenWhole(place, camera.now()))
    expect(cut).not.toEqual([])
    for (const place of cut) {
      expect(isSeen(atFrame(place, camera.now(), 30))).toBe(true)
    }
  })

  it("stands still while one looks at what is near the middle", () => {
    const camera = createHenCamera()
    const all = around(24, 1100)
    camera.step(1, all, { x: 700, y: 500 })
    const before = camera.now()
    camera.step(1, all, { x: 780, y: 540 })
    expect(camera.now()).toEqual(before)
  })
})
