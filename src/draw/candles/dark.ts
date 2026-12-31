import { Container, Sprite, Texture } from "pixi.js"
import { isLit } from "@/src/sim/candles/candles"
import { RISING_STEPS } from "@/src/sim/candles/lastWord"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "../between"
import type { Corner } from "../hud/clear"
import { TURN, type WindowLight } from "../glass/windowShare"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"

/** So many pixels of a room are one of the dark. */
const COARSE = 12
const NIGHT = "rgb(8, 5, 28)"
/** How dark it is where there is no light at all, and how soon it goes. */
const DARKEST = 0.82
const LIFTS_BY = 0.02
const HERO_LIGHT = 350
const FALLEN_LIGHT = 260
const DANGER_LIGHT = 190
/** Foes are never in the dark themselves. This is what they throw around them. */
const FOE_GLOW = 0.5
const LORD_LIGHT = 240
const WAKE_LIGHT = 480
const SHOT_LIGHT = 130
const GOLD_LIGHT = 70
/** How much of the dark goes from a window that is lit, and from all of the room. */
const WINDOW_CLEARS = 0.96
const ROOM_CLEARS = 0.6
/** With the short wick, how far one sees with all of the light, and with none. */
const WICK_LIGHT = { full: 620, out: 165 }
/** How fast the light goes on around the window. */
const SHARE_SPEED = 0.012
/** Shaken pictures show a little more than the screen. */
const MARGIN = 48

type Light = Readonly<{ x: number; y: number; reach: number; much?: number }>

/**
 * The dark that lies over the room, with holes where there is light. Whoever moves in it
 * and all that warns is before it, so that it never hides what hurts.
 */
export const createDark = (
  corner: () => Corner,
  windowLight: () => WindowLight | null,
) => {
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil((STAGE_WIDTH + 2 * MARGIN) / COARSE)
  canvas.height = Math.ceil((STAGE_HEIGHT + 2 * MARGIN) / COARSE)
  const context = canvas.getContext("2d")
  const texture = Texture.from(canvas)
  const night = new Sprite(texture)
  const view = new Container({ children: [night] })
  view.visible = false
  let much = 0
  let share = 0
  let room = -1

  /** How far the hero sees by its own light. */
  let own = HERO_LIGHT

  const lightsOf = (run: Run, alpha: number): Light[] => {
    const { hero, rooms, shots, step, candles } = run
    const { lastWord } = candles
    const { fallen, foes, loot, traps } = rooms[run.at]
    const at = placeOf(hero, alpha)
    const breath = Math.sin(step / 23) * 8
    return [
      { x: at.x, y: at.y - hero.height / 2, reach: own + breath },
      ...fallen.map(({ x, y }) => ({ x, y, reach: FALLEN_LIGHT, much: 0.85 })),
      ...foes.map((foe) => {
        const { x, y } = placeOf(foe, alpha)
        const { isBoss } = kindOf(foe.kind)
        const isDanger = foe.mood === "windup" || foe.mood === "strike"
        const light = isBoss ? LORD_LIGHT : DANGER_LIGHT
        // The candles of its wake light all of it.
        const isWaking = isBoss && (lastWord ?? RISING_STEPS) < RISING_STEPS
        if (isWaking) return { x, y: y - foe.height / 2, reach: WAKE_LIGHT }
        const reach = light * (isDanger ? 1 : 0.6) + foe.width / 2
        const part = isBoss ? 0.9 : FOE_GLOW
        return { x, y: y - foe.height / 2, reach, much: isDanger ? 1 : part }
      }),
      ...traps
        .filter(({ mood }) => mood === "windup" || mood === "strike")
        .map(({ box: { left, right, top, bottom } }) => ({
          x: (left + right) / 2,
          y: (top + bottom) / 2,
          reach: DANGER_LIGHT + Math.max(right - left, bottom - top) / 2,
        })),
      ...shots.map((shot) => ({ ...placeOf(shot, alpha), reach: SHOT_LIGHT })),
      ...loot.map((one) => ({ ...placeOf(one, alpha), reach: GOLD_LIGHT })),
    ]
  }

  return {
    view,
    step(run: Run) {
      const { color } = run.rooms[run.at]
      const isDim = isLit(run, "dimRelation")
      const { left } = run.candles.wick
      const { full, out } = WICK_LIGHT
      const most = isDim ? HERO_LIGHT : full
      own += (out + (most - out) * left - own) * 0.12
      // Without the other candle of the dark there is none until the light goes down.
      const night = isDim ? 1 : 0.9 * (1 - left) ** 1.4
      const wanted = color < 1 ? night : 0
      const lit = windowLight()?.share ?? 0
      share = room === run.at ? Math.min(lit, share + SHARE_SPEED) : lit
      room = run.at
      much += Math.max(-LIFTS_BY, Math.min(0.08, wanted - much))
    },
    draw(run: Run, alpha: number) {
      view.visible = much > 0.01
      if (!view.visible || !context) return
      const seen = corner()
      // The camera may stand back, and then more of the room is seen.
      const coarse = COARSE / seen.scale
      const margin = MARGIN / seen.scale
      const [left, top] = [seen.x - margin, seen.y - margin]
      night.setSize(canvas.width * coarse, canvas.height * coarse)
      night.position.set(left, top)
      context.globalCompositeOperation = "source-over"
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.globalAlpha = DARKEST * much * (1 - ROOM_CLEARS * share)
      context.fillStyle = NIGHT
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.globalAlpha = 1
      context.globalCompositeOperation = "destination-out"
      const pane = windowLight()
      if (pane && share > 0) {
        const [cx, cy] = [(pane.x - left) / coarse, (pane.y - top) / coarse]
        const r = pane.reach / coarse
        const hole = context.createRadialGradient(cx, cy, r * 0.6, cx, cy, r)
        hole.addColorStop(0, `rgba(0, 0, 0, ${WINDOW_CLEARS})`)
        hole.addColorStop(1, "rgba(0, 0, 0, 0)")
        context.fillStyle = hole
        context.beginPath()
        context.moveTo(cx, cy)
        context.arc(cx, cy, r, TURN / 4, TURN / 4 + TURN * share)
        context.fill()
      }
      for (const { x, y, reach, much: part = 1 } of lightsOf(run, alpha)) {
        const [cx, cy] = [(x - left) / coarse, (y - top) / coarse]
        const r = reach / coarse
        if (cx < -r || cy < -r || cx > canvas.width + r) continue
        const hole = context.createRadialGradient(cx, cy, 0, cx, cy, r)
        hole.addColorStop(0, `rgba(0, 0, 0, ${part})`)
        hole.addColorStop(0.45, `rgba(0, 0, 0, ${0.85 * part})`)
        hole.addColorStop(1, "rgba(0, 0, 0, 0)")
        context.fillStyle = hole
        context.fillRect(cx - r, cy - r, 2 * r, 2 * r)
      }
      texture.source.update()
    },
  }
}
