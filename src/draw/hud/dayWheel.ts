import { Container, Graphics } from "pixi.js"
import { isTimed, timeUsed } from "@/src/sim/clearing"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { openStorage } from "@/src/session/storage"
import { clamp01, mix } from "../between"
import { balance, say } from "../pages/text"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"

/*
 * A small window like a wheel, at the tip of the health. While it counts how long a fight takes, its
 * light goes out pane by pane. As long as more than half of it is lit, all of the gold for being
 * quick is still there: then the rest turns from gold to honey, and is gone with the last pane.
 * Nobody can guess that, so it is told once, after the first fight that it has counted.
 * It isn't there in the first castle of all, which has enough to teach.
 */

const TELLS = "Clear the room before the flower is gone: more gold."
const TELLS_SECONDS = 6
/** It takes more than one line before it gets this near to the map. */
const TELLS_GAP = 16
const TOLD = "flower"

const PANES = 8
const INNER = 9
const OUTER = 28
const TELLS_AT = OUTER + 18
const LEAD = "#120e24"
const DARK = "#33295a"
const FULL = ["#ffd45a", "#ffe694"]
const LESS = ["#d98f3c", "#c67c34"]
/** With so many times the fair time nothing is left. */
const ALL = 2
const COMES = 5
const GOES = 3
/** For so long it flares up once the room was won in time. */
const FLARE_SECONDS = 0.55

/** A petal from the middle out, round at its end. 0 is up, and it goes around like a clock. */
const petal = (i: number, size: number): number[] => {
  const middle = ((i + 0.5) / PANES) * Math.PI * 2 - Math.PI / 2
  const half = (Math.PI / PANES) * 0.84
  const at = (turn: number, reach: number) => [
    Math.cos(middle + turn * half) * reach,
    Math.sin(middle + turn * half) * reach,
  ]
  const out = mix(INNER + 3, OUTER, size)
  return [
    ...at(-0.7, INNER),
    ...at(-1, mix(INNER, out, 0.72)),
    ...at(-0.55, mix(INNER, out, 0.95)),
    ...at(0, out),
    ...at(0.55, mix(INNER, out, 0.95)),
    ...at(1, mix(INNER, out, 0.72)),
    ...at(0.7, INNER),
  ]
}

export const createDayWheel = () => {
  const glow = new Graphics()
  const panes = new Graphics()
  const tells = say(TELLS, TELLS_AT, 0, {
    size: 25,
    color: "#fff4d6",
    wrap: STAGE_WIDTH,
  })
  tells.anchor.set(0, 0.5)
  tells.alpha = 0
  const view = new Container({ children: [glow, panes, tells], alpha: 0 })
  const storage = openStorage()
  let hasTold = storage.getItem(TOLD) !== null
  /** For how long it is still to be told, which is only begun once a fight is won. */
  let telling = 0
  let shownIn: Run["rooms"][number] | null = null
  let used = 0
  let flare = 0
  let wrapped = 0

  const paint = () => {
    const left = clamp01(1 - used / ALL) * PANES
    const colors = used <= 1 ? FULL : LESS
    glow.clear()
    const shine = flare > 0 ? 0.7 * flare : left > 0 ? 0.1 : 0
    glow
      .circle(0, 0, OUTER + 10 + 16 * flare)
      .fill({ color: FULL[0], alpha: shine })
    panes
      .clear()
      .circle(0, 0, OUTER + 5)
      .fill(LEAD)
    for (let i = 0; i < PANES; i += 1) {
      panes.poly(petal(i, 1)).fill(DARK)
      // The first to go is the one right of the top, as on a clock.
      const lit = clamp01(left - (PANES - 1 - i))
      if (lit <= 0) continue
      const color = flare > 0.75 ? "#fff6d0" : colors[i % 2]
      panes.poly(petal(i, lit)).fill(color)
    }
    panes.circle(0, 0, INNER - 3).fill(left > 0 ? "#fff6d0" : DARK)
  }

  return {
    view,
    step({ events, gone }: Run) {
      if (gone === 0) return
      const isWhole = (event: GameEvent) =>
        event.type === "quick" && event.isWhole
      if (events.some(isWhole)) flare = 1
      const isWon = events.some(({ type }) => type === "cleared")
      if (isWon && !hasTold) telling = TELLS_SECONDS
    },
    /** The map begins so far right of the middle of the wheel. */
    draw(run: Run, seconds: number, toMap: number) {
      const room = run.rooms[run.at]
      const isOn = run.gone > 0 && isTimed(run) && !run.ending
      if (room !== shownIn) {
        shownIn = room
        flare = 0
        telling = 0
        if (!isOn) view.alpha = 0
      }
      const isTelling =
        telling > 0 && !run.ending && turns.ask("flower", "hint", TELLS)
      if (isTelling) {
        const wide = toMap - TELLS_AT - TELLS_GAP
        if (wide !== wrapped) balance(tells, wide)
        wrapped = wide
        telling -= seconds
        // Whoever has run on before it could be read is told after the next fight.
        if (telling < TELLS_SECONDS / 2 && !hasTold) {
          hasTold = true
          storage.setItem(TOLD, "yes")
        }
      }
      tells.alpha = clamp01(tells.alpha + (isTelling ? 4 : -4) * seconds)
      if (isOn) used = timeUsed(run)
      const isSeen = (isOn && used < ALL) || flare > 0 || tells.alpha > 0
      const way = isSeen ? COMES : -GOES
      view.alpha = clamp01(view.alpha + way * seconds)
      view.visible = view.alpha > 0
      if (!view.visible) return
      flare = Math.max(0, flare - seconds / FLARE_SECONDS)
      view.scale.set(1 + 0.35 * Math.sin(flare * Math.PI))
      paint()
    },
  }
}
