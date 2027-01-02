import { Container, Graphics } from "pixi.js"
import {
  BREAKS_FROM,
  type Crack,
  CRACK_LASTS,
  type Cracks,
} from "@/src/sim/fun/cracks"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "./between"
import { INK } from "./look"
import { words } from "./words"

/*
 * How the ideas look that are only tried out: as little as it takes to feel them.
 */

/** The light that comes through the cracks of each. */
export const LIGHTS: Readonly<Record<HeroName, string>> = {
  angler: "#7ae8f0",
  beekeeper: "#ffcf4a",
  bellguard: "#ffc45a",
  doorward: "#ffa86a",
  foxglove: "#e89cff",
  grandmother: "#b4c4ff",
  magpie: "#6ad8ff",
  miller: "#ffe2a8",
  warhorse: "#ffb050",
}

const GROWS = 7
const FADES = 90
const CREAM = "#fff6dc"

/** A splinter of the pane that has broken. */
type Shard = {
  x: number
  y: number
  vx: number
  vy: number
  turn: number
  spin: number
  size: number
  age: number
}
const SHARD_STEPS = 46
const MOST_SHARDS = 90
/** Of a crack with many corners, only some throw one. */
const SHARDS_EACH = 9

/** Draws as much of it as has grown by now. */
const trace = (pen: Graphics, { lines, age }: Crack, alpha: number) => {
  const grown = clamp01((age + 1 + alpha) / GROWS)
  for (const line of lines) {
    const steps = (line.length - 1) * grown
    pen.moveTo(...line[0])
    for (let i = 1; i <= Math.ceil(steps); i += 1) {
      const part = Math.min(1, steps - (i - 1))
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]]
      pen.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part)
    }
  }
  return pen
}

const createCracksView = () => {
  const halo = new Graphics()
  halo.blendMode = "add"
  const pen = new Graphics()
  const back = new Container({ children: [halo, pen] })
  const flash = new Graphics()
  flash.blendMode = "add"
  const splinters = new Graphics()
  const front = new Container({ children: [flash, splinters] })
  let shards: Shard[] = []
  /** Those that have just broken, and for how long. */
  let gone: { crack: Crack; steps: number }[] = []
  let known: readonly Crack[] = []

  const shatter = ({ lines, size }: Crack) => {
    for (const line of lines) {
      const every = Math.ceil((line.length * lines.length) / SHARDS_EACH)
      for (const [i, [x, y]] of line.entries()) {
        if (i % every > 0) continue
        if (shards.length > MOST_SHARDS) return
        shards.push({
          x,
          y,
          vx: (Math.random() - 0.5) * (7 + size),
          vy: -Math.random() * (5 + size * 0.5) - 1,
          turn: Math.random() * 6,
          spin: (Math.random() - 0.5) * 0.4,
          size: 7 + Math.random() * 12,
          age: 0,
        })
      }
    }
  }

  return {
    back,
    front,
    step(run: Run, fun: Cracks) {
      if (run.events.some(({ type }) => type === "room")) {
        shards = []
        gone = []
      }
      const broke = run.events.some(
        (event) => event.type === "fun" && event.what === "breaks",
      )
      for (const crack of known) {
        if (!broke || fun.cracks.includes(crack) || crack.fuse === null)
          continue
        gone.push({ crack, steps: 0 })
        shatter(crack)
      }
      known = [...fun.cracks]
      for (const one of gone) one.steps += 1
      gone = gone.filter(({ steps }) => steps < 14)
      for (const shard of shards) {
        shard.x += shard.vx
        shard.y += shard.vy
        shard.vy += 0.55
        shard.turn += shard.spin
        shard.age += 1
      }
      shards = shards.filter(({ age }) => age < SHARD_STEPS)
    },
    draw(run: Run, fun: Cracks, alpha: number) {
      const color = LIGHTS[run.heir.hero]
      halo.clear()
      pen.clear()
      flash.clear()
      splinters.clear()
      const time = run.step + alpha
      for (const crack of fun.cracks) {
        const left = clamp01((CRACK_LASTS - crack.age) / FADES)
        // Brighter, the more hang together: so one sees what is worth a dash.
        const isReady = crack.size >= BREAKS_FROM
        const much = isReady ? clamp01(0.3 + crack.size / 11) : 0
        const beats = 0.85 + 0.15 * Math.sin(time * (0.08 + much * 0.16))
        const isLit = crack.fuse !== null
        trace(halo, crack, alpha).stroke({
          color,
          width: 16 + much * 22,
          alpha: (isLit ? 0.5 : 0.1 + much * 0.22) * left * beats,
          join: "round",
          cap: "round",
        })
        trace(pen, crack, alpha).stroke({
          color: INK,
          width: 11 + much * 3,
          alpha: 0.9 * left,
          join: "round",
          cap: "round",
        })
        trace(pen, crack, alpha).stroke({
          color: isLit ? "#ffffff" : color,
          width: isLit ? 6 : 3.5 + much * 3.5,
          alpha: left * (isReady || isLit ? 1 : 0.55),
          join: "round",
          cap: "round",
        })
      }
      for (const { crack, steps } of gone) {
        const part = 1 - (steps + alpha) / 15
        trace(flash, crack, 1).stroke({
          color,
          width: 10 + 30 * part,
          alpha: 0.3 * part,
          join: "round",
          cap: "round",
        })
        trace(flash, crack, 1).stroke({
          color: CREAM,
          width: 3 + 7 * part,
          alpha: part,
          join: "round",
          cap: "round",
        })
      }
      for (const { x, y, turn, size, age } of shards) {
        const [c, s] = [Math.cos(turn) * size, Math.sin(turn) * size]
        splinters
          .poly([x + c, y + s, x - s * 0.7, y + c * 0.7, x - c * 0.6, y - s])
          .fill({ color: age < 5 ? "#ffffff" : color, alpha: 0.9 })
          .stroke({ color: INK, width: 2.5 })
      }
    },
  }
}

/** What one is told, as long as one hasn't done it yet. */
const hintOf = ({ fun, rooms, at }: Run): string => {
  if (!fun || rooms[at].foes.length === 0) return ""
  if (fun.broke > 0) return ""
  return fun.cracks.some(({ size }) => size >= BREAKS_FROM)
    ? "Dash through the bright cracks: they break!"
    : "Your hits crack the window."
}

export const createFunView = () => {
  const cracks = createCracksView()
  const back = new Container({ children: [cracks.back] })
  const hint = words("", 0, 0, { size: 36, color: CREAM, hasEdge: true })
  const front = new Container({ children: [cracks.front, hint] })
  back.visible = false
  front.visible = false
  return {
    back,
    front,
    step(run: Run) {
      const { fun } = run
      if (!fun || run.freeze > 0) return
      cracks.step(run, fun)
    },
    draw(run: Run, alpha: number) {
      const { fun } = run
      back.visible = fun !== undefined
      front.visible = fun !== undefined
      if (!fun) return
      cracks.draw(run, fun, alpha)
      const text = run.ending ? "" : hintOf(run)
      hint.visible = text !== ""
      if (hint.text !== text) hint.text = text
      const { x, y } = placeOf(run.hero, alpha)
      hint.position.set(x, y + 52)
    },
  }
}
