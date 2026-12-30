import { Container, Graphics } from "pixi.js"
import type { Screen } from "@/src/session/game"
import {
  MOST_VOLUME,
  type Volume,
  VOLUME_ROWS,
  type VolumeRow,
} from "@/src/session/volume"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { INK } from "./look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { words } from "./words"

type VolumeView = Readonly<{
  view: Container
  draw: (volume: Volume, screen: Screen) => void
}>

const PAPER = "#f3e8cd"
const GOLD = "#f0c24f"
const DIM = "#6b5f78"
const RED = "#d8453a"
/** In a run, the sign is only there for this long after a change. */
const SHOWN_STEPS = 1.5 * STEPS_PER_SECOND

const NAMES: Readonly<Record<VolumeRow, string>> = {
  all: "All sound",
  music: "Music",
}
const ROWS_TOP = 730
const ROW_HEIGHT = 74
const PIP = { width: 22, gap: 10 }

/** One bar for each step of the volume, and the taller the louder. */
const rowOf = (
  row: VolumeRow,
  i: number,
  { levels, chosen, isMuted }: Volume,
): Container => {
  const isChosen = row === chosen
  const y = ROWS_TOP + i * ROW_HEIGHT
  const middle = STAGE_WIDTH / 2
  const name = words(NAMES[row], middle - 70, y, {
    size: 34,
    color: isChosen ? GOLD : PAPER,
  })
  name.anchor.set(1, 0.5)
  const pips = new Graphics()
  for (let pip = 0; pip < MOST_VOLUME; pip += 1) {
    const height = 14 + pip * 3
    const x = middle + pip * (PIP.width + PIP.gap)
    const isOn = pip < levels[row]
    pips.roundRect(x, y + 20 - height, PIP.width, height, 5)
    if (isOn) pips.fill(isMuted ? DIM : isChosen ? GOLD : PAPER)
    else pips.stroke({ color: DIM, width: 3 })
  }
  if (isChosen) {
    const x = name.x - name.width - 44
    pips.poly([x, y - 13, x + 20, y, x, y + 13]).fill(GOLD)
  }
  return new Container({ children: [pips, name] })
}

/** A little bell that rings, or is crossed out. */
const signOf = ({ levels, isMuted }: Volume): Container => {
  const g = new Graphics()
  const isSilent = isMuted || levels.all === 0
  g.roundRect(-46, -40, 164, 80, 20)
    .fill(PAPER)
    .stroke({ color: INK, width: 5 })
  g.moveTo(-26, 14)
    .quadraticCurveTo(-16, 4, -16, -10)
    .quadraticCurveTo(-14, -26, 0, -26)
    .quadraticCurveTo(14, -26, 16, -10)
    .quadraticCurveTo(16, 4, 26, 14)
    .closePath()
    .fill(isSilent ? "#b5aab0" : GOLD)
    .stroke({ color: INK, width: 5, join: "round" })
  g.circle(0, 21, 6).fill(INK)
  if (isSilent) {
    g.moveTo(-26, 24)
      .lineTo(26, -26)
      .stroke({ color: RED, width: 8, cap: "round" })
  }
  const level = words(isSilent ? "off" : String(levels.all), 70, 0, {
    size: 34,
  })
  const sign = new Container({ children: [g, level] })
  sign.scale.set(0.8)
  sign.position.set(STAGE_WIDTH - 104, STAGE_HEIGHT - 44)
  return sign
}

/** Not "+", as that takes Shift on many keyboards, which is the key of a dash. */
const HINT = "Volume: arrows, or - and =     Mute: M"

/** How loud it is: a sign in the corner, and two rows where a run is paused. */
export const createVolumeView = (): VolumeView => {
  const view = new Container()
  let shown = ""
  return {
    view,
    draw(volume, screen) {
      const isRun = screen.name === "run"
      const isPaused = isRun && screen.isPaused
      view.visible = !isRun || isPaused || volume.sinceChange < SHOWN_STEPS
      const { levels, isMuted, chosen } = volume
      const now = JSON.stringify([levels, isMuted, chosen, isPaused])
      if (now === shown) return
      shown = now
      for (const child of view.removeChildren()) {
        child.destroy({ children: true })
      }
      view.addChild(signOf(volume))
      if (!isPaused) return
      const y = ROWS_TOP + VOLUME_ROWS.length * ROW_HEIGHT + 10
      const hint = { size: 28, color: PAPER }
      view.addChild(
        ...VOLUME_ROWS.map((row, i) => rowOf(row, i, volume)),
        words(HINT, STAGE_WIDTH / 2, y, hint),
      )
    },
  }
}
