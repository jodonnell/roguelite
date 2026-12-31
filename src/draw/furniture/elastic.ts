import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { fan } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { INK } from "../look"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { createLine } from "./herLine"

type Place = Readonly<{ x: number; y: number }>

const LILAC = "#b184f4"
const CREAM = "#ffeccb"
const GOLD = ["#ffcf4a", "#ffe08a", "#ffb93a"]

/** What holds it to the wall. */
const button = cutGlass((cut) => {
  cut(ellipse(0, 0, 27, 27, 24), {
    colors: GOLD,
    light: 1.1,
    cut: fan(0, 0, 6),
    lead: 6,
  })
  for (const [x, y] of [
    [-8, -8],
    [8, -8],
    [-8, 8],
    [8, 8],
  ]) {
    cut(ellipse(x, y, 4, 4, 10), { colors: ["#2a1a3c"], light: 0.3, lead: 0 })
  }
})

/** It has so many panes, however long it is. */
const PANES = 26
/** So long an end hangs from her while it is on no wall. */
const HANGS = 96
const FLIES_BACK = 16

/** Panes of glass along a way, in two colors by turns. */
const drawBand = (
  g: Graphics,
  way: (part: number) => Place,
  thick: number,
  panes = PANES,
) => {
  const places = Array.from({ length: panes + 1 }, (_, i) => way(i / panes))
  const edge = (i: number, side: number) => {
    const before = places[Math.max(0, i - 1)]
    const after = places[Math.min(panes, i + 1)]
    const [x, y] = [after.x - before.x, after.y - before.y]
    const far = Math.hypot(x, y) || 1
    const { x: right, y: down } = places[i]
    const by = (side * thick) / 2 / far
    return [right - y * by, down + x * by]
  }
  for (let i = 0; i < panes; i += 1) {
    g.poly([
      ...edge(i, -1),
      ...edge(i + 1, -1),
      ...edge(i + 1, 1),
      ...edge(i, 1),
    ])
      .fill(i % 2 ? CREAM : LILAC)
      .stroke({ color: INK, width: 5, join: "round" })
  }
}

const tailOf = (her: Foe, alpha: number): Place => ({
  x: mix(her.wasX, her.x, alpha) - (her.facing * her.width) / 2.5,
  y: mix(her.wasY, her.y, alpha) - Math.min(54, her.height / 2),
})
const herIn = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "eiderdowager")

export const elastic: FurnitureLook = {
  glasses: [button],
  create(piece) {
    const behind = new Graphics()
    // Once it can be cut, nothing hides it.
    const before = new Graphics()
    const { view: held } = createPart(button)
    const line = createLine("“I have had elastic sewn in.”")
    let time = 0
    /** Where its loose end is, which lags behind her. */
    let end: Place | null = null
    /** Where she was as it was cut. */
    let last: Place = { x: 0, y: 0 }
    return {
      view: new Container({ children: [line.view, behind, held] }),
      front: new Container({ children: [before] }),
      step(run) {
        time += 1
        line.step()
        const her = herIn(run)
        if (!her) return
        const tail = tailOf(her, 1)
        const wanted = {
          x: tail.x - her.facing * 26 + Math.sin(time / 9) * 7,
          y: Math.min(tail.y + HANGS, her.y - 14),
        }
        end = end
          ? {
              x: mix(end.x, wanted.x, 0.16),
              y: mix(end.y, wanted.y, 0.22),
            }
          : wanted
        if (piece.state === "tight") last = tail
      },
      draw(run, alpha) {
        behind.clear()
        before.clear()
        const band = piece.state === "tight" ? before : behind
        const her = herIn(run)
        held.visible = !!her
        if (!her || !end) return
        const { state, steps, x, y } = piece
        const tail = tailOf(her, alpha)
        const at = { x, y }
        if (state === "" || state === "pinned") {
          // She reaches for the wall with it, and then it is there.
          const part = state === "pinned" ? Math.min(1, steps / 14) : 0
          const to = { x: mix(end.x, x, part), y: mix(end.y, y, part) }
          held.position.copyFrom(to)
          held.scale.set(mix(0.7, 1, part))
          const sag = 26 * (1 - part * 0.4)
          drawBand(
            band,
            (along) => ({
              x: mix(to.x, tail.x, along),
              y: mix(to.y, tail.y, along) + Math.sin(along * Math.PI) * sag,
            }),
            14,
            8,
          )
          return
        }
        held.position.copyFrom(at)
        held.scale.set(1)
        if (state === "cut") {
          // Each half curls up into what it is sewn to.
          const left = Math.max(0, 1 - (steps + alpha) / FLIES_BACK)
          if (left <= 0) return
          const middle = mix(x, last.x, 0.5)
          for (const from of [at, last]) {
            drawBand(
              band,
              (along) => ({
                x: mix(from.x, middle, along * left),
                y:
                  from.y +
                  Math.sin(along * 14 + steps) * 46 * along * (1.2 - left),
              }),
              15,
              12,
            )
          }
          return
        }
        const isTight = state === "tight"
        // Slack it waves, and tight it hums.
        const waves = state === "slack" ? 24 : isTight ? 3.5 : 9
        const turns = state === "slack" ? 5 : 11
        const speed = state === "slack" ? 0.3 : 2.1
        drawBand(
          band,
          (along) => ({
            x: mix(at.x, tail.x, along),
            y:
              mix(at.y, tail.y, along) +
              Math.sin(along * Math.PI) *
                Math.sin(along * Math.PI * turns - (time + alpha) * speed) *
                waves,
          }),
          isTight ? 17 : 19,
        )
        const strain = isTight ? Math.sin(time * 2.3) * 0.06 : 0
        held.scale.set(1 + strain, 1 - strain)
      },
    }
  },
}
