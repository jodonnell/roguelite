import { shards } from "@/src/draw/glass/cuts"
import { shade } from "@/src/draw/glass/shade"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { createSheet } from "@/src/draw/glass/sheet"

const WIDTH = 240
const HEIGHT = 120
/** Glass further away than this doesn't change a pixel. */
const MARGIN = 24

const createWall = () => {
  const sheet = createSheet(WIDTH, HEIGHT)
  sheet.cut(box(0, 0, WIDTH, HEIGHT), {
    colors: ["#336699", "#993366", "#669933"],
    cut: shards(40, 3),
    light: (x) => 0.3 + x / WIDTH,
  })
  sheet.cut(ellipse(120, 60, 40), { colors: ["#000000"], isHole: true })
  return sheet
}

test("a part of a sheet looks as it does in the whole", () => {
  const sheet = createWall()
  const rough = sheet.cutPanes(0.5)
  const all = { x: 0, y: 0, width: WIDTH, height: HEIGHT }
  const whole = shade(sheet.cutPanes(2, all, rough), 2, undefined, true)
  const area = { x: 60, y: 0, width: 120, height: HEIGHT }
  const frame = { x: area.x, y: area.y, density: 1 }
  const part = shade(sheet.cutPanes(2, area, rough), 2, frame, true)

  let most = 0
  for (let y = MARGIN; y < HEIGHT - MARGIN; y += 1) {
    for (let x = MARGIN; x < area.width - MARGIN; x += 1) {
      const i = (y * area.width + x) * 4
      const j = (y * WIDTH + x + area.x) * 4
      for (let byte = 0; byte < 4; byte += 1) {
        most = Math.max(
          most,
          Math.abs(part.glass[i + byte] - whole.glass[j + byte]),
        )
      }
    }
  }
  expect(most).toBeLessThan(3)
})

test("nothing is left in a hole but the lead around it", () => {
  const { glass } = shade(createWall().cutPanes(2), 2, undefined, true)
  const at = (x: number, y: number) => glass[(y * WIDTH + x) * 4 + 3]
  expect(at(120, 60)).toBe(0)
  expect(at(80, 60)).toBeGreaterThan(100)
  expect(at(80, 60)).toBeLessThan(150)
  expect(at(20, 60)).toBeGreaterThan(127)
})
