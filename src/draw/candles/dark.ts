import { Container, type PointData, Sprite, Texture } from "pixi.js"
import { isLit } from "@/src/sim/candles/candles"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { createCrowd } from "../things/crowd"
import type { Glass } from "../glass/paintPart"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"

/** So many pixels of a room are one of the dark. */
const COARSE = 12
const NIGHT = "rgb(8, 5, 28)"
/** How dark it is where there is no light at all, and how soon it goes. */
const DARKEST = 0.93
const LIFTS_BY = 0.02
const HERO_LIGHT = 350
const FALLEN_LIGHT = 260
const DANGER_LIGHT = 190
const SHOT_LIGHT = 130
const GOLD_LIGHT = 70
/** Shaken pictures show a little more than the screen. */
const MARGIN = 48

const eye: Glass = [
  {
    points: [-6, 0, 0, -9, 6, 0, 0, 9],
    colors: ["#e4e8ff"],
    light: 1.7,
    outer: 0,
  },
]

type Light = Readonly<{ x: number; y: number; reach: number; much?: number }>

/** The dark that lies over all but the hero, with holes where there is light. */
export const createDark = (corner: () => PointData) => {
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil((STAGE_WIDTH + 2 * MARGIN) / COARSE)
  canvas.height = Math.ceil((STAGE_HEIGHT + 2 * MARGIN) / COARSE)
  const context = canvas.getContext("2d")
  const texture = Texture.from(canvas)
  const night = new Sprite(texture)
  night.setSize(canvas.width * COARSE, canvas.height * COARSE)
  const eyes = createCrowd([eye])
  const view = new Container({ children: [night, eyes.view] })
  view.visible = false
  let much = 0

  const lightsOf = (run: Run, alpha: number): Light[] => {
    const { hero, rooms, at, shots, step } = run
    const { fallen, foes, loot } = rooms[at]
    const own = placeOf(hero, alpha)
    const breath = Math.sin(step / 23) * 8
    return [
      { x: own.x, y: own.y - hero.height / 2, reach: HERO_LIGHT + breath },
      ...fallen.map(({ x, y }) => ({ x, y, reach: FALLEN_LIGHT, much: 0.85 })),
      ...foes
        .filter(({ mood }) => mood === "windup" || mood === "strike")
        .map((foe) => {
          const { x, y } = placeOf(foe, alpha)
          const reach = DANGER_LIGHT + foe.width / 2
          return { x, y: y - foe.height / 2, reach }
        }),
      ...shots.map((shot) => ({ ...placeOf(shot, alpha), reach: SHOT_LIGHT })),
      ...loot.map((one) => ({ ...placeOf(one, alpha), reach: GOLD_LIGHT })),
    ]
  }

  return {
    view,
    step(run: Run) {
      const { color } = run.rooms[run.at]
      const wanted = isLit(run, "dimRelation") && color < 1 ? 1 : 0
      much += Math.max(-LIFTS_BY, Math.min(0.08, wanted - much))
    },
    draw(run: Run, alpha: number) {
      view.visible = much > 0.01
      if (!view.visible || !context) return
      const at = corner()
      const [left, top] = [at.x - MARGIN, at.y - MARGIN]
      night.position.set(left, top)
      context.globalCompositeOperation = "source-over"
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.globalAlpha = DARKEST * much
      context.fillStyle = NIGHT
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.globalAlpha = 1
      context.globalCompositeOperation = "destination-out"
      const lights = lightsOf(run, alpha)
      for (const { x, y, reach, much: part = 1 } of lights) {
        const [cx, cy] = [(x - left) / COARSE, (y - top) / COARSE]
        const r = reach / COARSE
        if (cx < -r || cy < -r || cx > canvas.width + r) continue
        const hole = context.createRadialGradient(cx, cy, 0, cx, cy, r)
        hole.addColorStop(0, `rgba(0, 0, 0, ${part})`)
        hole.addColorStop(0.45, `rgba(0, 0, 0, ${0.85 * part})`)
        hole.addColorStop(1, "rgba(0, 0, 0, 0)")
        context.fillStyle = hole
        context.fillRect(cx - r, cy - r, 2 * r, 2 * r)
      }
      texture.source.update()
      for (const foe of run.rooms[run.at].foes) {
        if (!isInSight(foe, run) || foe.kind === "glimmer") continue
        const { x, y } = placeOf(foe, alpha)
        const middle = y - foe.height * 0.62
        const near = Math.max(
          ...lights.map(
            (one) => 1 - Math.hypot(one.x - x, one.y - middle) / one.reach,
          ),
        )
        // Only the eyes are seen of who is in the dark, and they blink.
        const isBlinking = (run.step + foe.id * 47) % 150 < 7
        const seen = Math.max(0, Math.min(1, 1 - near * 3)) * much
        if (seen === 0 || isBlinking) continue
        for (const aside of [-0.02, 0.2]) {
          eyes.put(eye, {
            x: x + foe.facing * foe.width * aside * 1.15,
            y: middle,
            alpha: seen,
          })
        }
      }
      eyes.finish()
    },
  }
}
