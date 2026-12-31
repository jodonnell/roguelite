import { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { foresee, type Omen } from "@/src/sim/foresee"
import { isFoeInFlour } from "@/src/sim/flour"
import type { Run } from "@/src/sim/state"
import { INK } from "../look"

/** It looks again after so many steps, as a foe goes on taking aim. */
const EVERY = 3
/** The marks on a way are this far apart. */
const APART = 66
const MARK = 19

type Way = readonly Omen[]

const waysOf = (omens: readonly Omen[]): Way[] => {
  const ways = new Map<number, Omen[]>()
  for (const omen of omens) {
    const way = ways.get(omen.of)
    if (way) way.push(omen)
    else ways.set(omen.of, [omen])
  }
  return [...ways.values()]
}

/**
 * Flour shows what comes: where a foe in it will strike, its way is marked by
 * panes that light up one after the other.
 */
export const createOmens = () => {
  const view = new Graphics()
  let ways: Way[] = []
  let time = 0

  const mark = (x: number, y: number, size: number, turn: number) => {
    const [cos, sin] = [Math.cos(turn) * size, Math.sin(turn) * size]
    // An arrowhead, cut from two panes.
    const tip = [x + cos * 1.1, y + sin * 1.1]
    const notch = [x - cos * 0.35, y - sin * 0.35]
    const left = [x - cos * 0.9 + sin * 0.85, y - sin * 0.9 - cos * 0.85]
    const right = [x - cos * 0.9 - sin * 0.85, y - sin * 0.9 + cos * 0.85]
    const lead = { color: INK, width: 3, join: "round" } as const
    view
      .poly([...tip, ...left, ...notch])
      .fill("#fff6e2")
      .stroke(lead)
    view
      .poly([...tip, ...right, ...notch])
      .fill("#ffb9a4")
      .stroke(lead)
  }

  const drawWay = (way: Way) => {
    let gone = APART / 2
    let count = 0
    for (let i = 1; i < way.length; i += 1) {
      const [from, to] = [way[i - 1], way[i]]
      const [x, y] = [to.x - from.x, to.y - from.y]
      gone += Math.hypot(x, y)
      if (gone < APART) continue
      gone = 0
      count += 1
      // They light up one by one, along the way.
      const wave = Math.max(0, Math.sin(time * 0.28 - count * 0.9))
      const size = MARK * (0.8 + 0.45 * wave)
      mark(to.x, to.y - to.height / 2, size, Math.atan2(y, x))
    }
  }

  return {
    view,
    step(run: Run) {
      if (run.freeze === 0) time += 1
      const isShown = (foe: Foe) =>
        foe.mood === "windup" && isFoeInFlour(run, foe)
      const foes = run.rooms[run.at].foes.filter(isShown)
      if (foes.length === 0) ways = []
      else if (time % EVERY === 0 || ways.length === 0) {
        ways = foes.flatMap((foe) => waysOf(foresee(run, foe)))
      }
    },
    draw() {
      view.clear()
      for (const way of ways) drawWay(way)
    },
  }
}
