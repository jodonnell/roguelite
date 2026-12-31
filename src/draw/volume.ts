import { Container, Graphics } from "pixi.js"
import type { Screen } from "@/src/session/game"
import { MOST_VOLUME, type Volume } from "@/src/session/volume"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { INK } from "./look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"

type VolumeView = Readonly<{
  view: Container
  draw: (volume: Volume, screen: Screen) => void
}>

const GOLD = "#ffc84a"
const SHINE = "#ffe69a"
const DARK = "#3a3a6e"
/** It is there for this long after a change, and then fades. */
const SHOWN_STEPS = 1.3 * STEPS_PER_SECOND
const FADE_STEPS = 0.3 * STEPS_PER_SECOND
const PIP = { width: 12, gap: 5 }

const drawSign = (g: Graphics, { levels, isMuted }: Volume) => {
  const isSilent = isMuted || levels.all === 0
  g.clear()
  g.roundRect(-46, -34, 262, 68, 14)
    .fill({ color: "#1b1838", alpha: 0.92 })
    .stroke({ color: "#a07a34", width: 4, alignment: 1 })
    .stroke({ color: INK, width: 5, alignment: 0 })
  g.moveTo(-24, 13)
    .quadraticCurveTo(-15, 4, -15, -9)
    .quadraticCurveTo(-13, -24, 0, -24)
    .quadraticCurveTo(13, -24, 15, -9)
    .quadraticCurveTo(15, 4, 24, 13)
    .closePath()
    .fill(isSilent ? "#76729a" : GOLD)
    .stroke({ color: "#120e24", width: 4, join: "round" })
  g.circle(0, 19, 5.5).fill(isSilent ? "#76729a" : GOLD)
  if (isSilent) {
    g.moveTo(-24, 22)
      .lineTo(24, -24)
      .stroke({ color: "#ff6a62", width: 6, cap: "round" })
  }
  for (let level = 0; level < MOST_VOLUME; level += 1) {
    const height = 12 + level * 2.6
    const x = 38 + level * (PIP.width + PIP.gap)
    const isOn = level < levels.all
    g.rect(x, 20 - height, PIP.width, height)
      .fill(!isOn ? DARK : isMuted ? "#76729a" : GOLD)
      .stroke({ color: "#120e24", width: 3, alignment: 0 })
    if (isOn && !isMuted) g.rect(x + 2, 22 - height, 3, height - 4).fill(SHINE)
  }
}

/** A sign in the corner that says how loud it is, when that was changed. */
export const createVolumeView = (): VolumeView => {
  const sign = new Graphics()
  sign.position.set(STAGE_WIDTH - 246, STAGE_HEIGHT - 56)
  const view = new Container({ children: [sign], visible: false })
  let shown = ""
  return {
    view,
    draw(volume, screen) {
      // A page that is paused shows it larger.
      const isPaused = screen.name === "run" && screen.isPaused
      const left = SHOWN_STEPS + FADE_STEPS - volume.sinceChange
      view.visible = !isPaused && left > 0
      view.alpha = Math.min(1, left / FADE_STEPS)
      const { levels, isMuted } = volume
      const now = JSON.stringify([levels, isMuted])
      if (!view.visible || now === shown) return
      shown = now
      drawSign(sign, volume)
    },
  }
}
