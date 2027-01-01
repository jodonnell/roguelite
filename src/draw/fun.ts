import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Boo } from "@/src/sim/fun/boo"
import { shouts } from "@/src/sim/fun/boo"
import {
  BREAKS_FROM,
  type Crack,
  CRACK_LASTS,
  type Cracks,
} from "@/src/sim/fun/cracks"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf, smooth } from "./between"
import { INK } from "./look"
import type { Lean } from "./lucky/pose"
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
      const color = LIGHTS[run.ringer.hero]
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

const SHOUT_STEPS = 46
const CRIES = ["EEK!", "WAAH!", "OH!", "HELP!", "YIKES!"]

type Cry = { view: Container; x: number; y: number; age: number; life: number }

/** What is shouted, and what comes back: words that are thrown up, and fade. */
const createCries = () => {
  const view = new Container()
  let cries: Cry[] = []
  const add = (
    text: string,
    { x, y }: Readonly<{ x: number; y: number }>,
    size: number,
    color: string,
    life: number,
  ) => {
    const made = words(text, 0, 0, { size, color, hasEdge: true })
    made.rotation = (Math.random() - 0.5) * 0.24
    const one = new Container({ children: [made] })
    view.addChild(one)
    cries.push({ view: one, x, y, age: 0, life })
  }
  const clear = () => {
    for (const cry of cries) cry.view.destroy({ children: true })
    cries = []
  }
  return {
    view,
    add,
    clear,
    step() {
      for (const cry of cries) cry.age += 1
      for (const cry of cries)
        if (cry.age >= cry.life) cry.view.destroy({ children: true })
      cries = cries.filter(({ age, life }) => age < life)
    },
    draw(alpha: number) {
      for (const { view: one, x, y, age, life } of cries) {
        const time = age + alpha
        const grown = Math.min(1, time / 5)
        one.scale.set(
          0.3 + grown * 0.7 + Math.max(0, 0.35 - time * 0.03) * grown,
        )
        one.position.set(x, y - smooth(time / life) * 34)
        one.alpha = clamp01((life - time) / 12)
      }
    },
  }
}

const createBooView = () => {
  const cries = createCries()
  const waves = new Graphics()
  waves.blendMode = "add"
  let heard: { x: number; y: number; way: number; age: number } | null = null
  return {
    back: waves,
    front: cries.view,
    step(run: Run) {
      cries.step()
      if (heard) heard.age += 1
      if (heard && heard.age > 24) heard = null
      const { hero } = run
      for (const event of run.events) {
        if (event.type === "room") cries.clear()
        if (event.type !== "fun") continue
        const { what, x, y, foe = 0 } = event
        switch (what) {
          case "shouts":
          case "fizzles": {
            const isHeard = what === "shouts"
            cries.add(
              isHeard ? shouts[run.ringer.hero].word : "...boo?",
              { x: x + hero.facing * 70, y: y - 130 },
              isHeard ? 76 : 40,
              isHeard ? LIGHTS[run.ringer.hero] : "#c8c0e0",
              SHOUT_STEPS,
            )
            if (isHeard) heard = { x, y, way: hero.facing, age: 0 }
            break
          }
          case "frightened":
            cries.add(
              CRIES[foe % CRIES.length],
              { x, y: y - 46 },
              44,
              CREAM,
              38,
            )
            break
          case "unmoved":
            cries.add("HMPF.", { x, y: y - 46 }, 34, "#c8c0e0", 34)
            break
          case "oops":
            cries.add("OOPS!", { x, y: y - 70 }, 52, "#ffd45a", 40)
            break
          default:
        }
      }
    },
    draw(run: Run, { buzz }: Boo, alpha: number) {
      cries.draw(alpha)
      waves.clear()
      const color = LIGHTS[run.ringer.hero]
      const { ahead, behind } = shouts[run.ringer.hero]
      if (heard) {
        const part = (heard.age + alpha) / 24
        for (let i = 0; i < 3; i += 1) {
          const far = clamp01(part * 1.5 - i * 0.16)
          if (far === 0) continue
          // To the side that it is heard on, as far as it is.
          const open = behind === 0 ? 0.55 : Math.PI
          const turn = heard.way > 0 ? 0 : Math.PI
          const reach = far * ahead
          waves
            .moveTo(
              heard.x + Math.cos(turn - open) * reach,
              heard.y + Math.sin(turn - open) * reach,
            )
            .arc(heard.x, heard.y, reach, turn - open, turn + open)
            .stroke({ color, width: 20 - i * 5, alpha: (1 - part) * 0.55 })
        }
      }
      if (!buzz) return
      const time = run.step + alpha
      for (let i = 0; i < 26; i += 1) {
        const turn = i * 2.4 + time * (0.03 + (i % 5) * 0.008)
        const far = ahead * (0.25 + ((i * 7) % 11) / 15)
        const x = buzz.x + Math.cos(turn) * far
        const y = buzz.y + Math.sin(turn * 1.3) * far * 0.6
        waves.ellipse(x, y, 7, 5).fill({
          color,
          alpha: 0.75 * clamp01(buzz.steps / 30),
        })
      }
    },
  }
}

const JUMP_STEPS = 12
/** How one holds itself that has had a fright: all of it goes up, and trembles. */
export const frightLean = (run: Run, foe: Foe, alpha: number): Lean | null => {
  const { fun } = run
  if (fun?.name !== "boo") return null
  const fright = fun.frights.find((one) => one.foe === foe.id)
  if (!fright) return null
  const time = fright.steps + alpha
  const up = Math.max(0, 1 - time / JUMP_STEPS)
  const shakes = Math.sin(time * 2.1) * 0.06
  const spins =
    fright.after === "jumps" && fright.carried > 0
      ? fright.way * Math.min(0.5, time * 0.03)
      : 0
  return {
    turn: shakes + spins,
    wide: 1 - 0.22 * up,
    tall: 1 + 0.34 * up,
  }
}

/** What one is told, as long as one hasn't done it yet. */
const hintOf = ({ fun, rooms, at }: Run): string => {
  if (!fun || rooms[at].foes.length === 0) return ""
  if (fun.name === "crack") {
    if (fun.broke > 0) return ""
    return fun.cracks.some(({ size }) => size >= BREAKS_FROM)
      ? "Dash through the bright cracks: they break!"
      : "Your hits crack the window."
  }
  if (fun.oops > 0 || fun.frightened > 2) return ""
  const isNear = rooms[at].foes.some(({ mood }) => mood === "windup")
  return isNear
    ? "It is about to strike: press down!"
    : "Shout at whoever is about to strike."
}

export const createFunView = () => {
  const cracks = createCracksView()
  const boo = createBooView()
  const back = new Container({ children: [cracks.back, boo.back] })
  const hint = words("", 0, 0, { size: 36, color: CREAM, hasEdge: true })
  const front = new Container({ children: [cracks.front, boo.front, hint] })
  back.visible = false
  front.visible = false
  return {
    back,
    front,
    step(run: Run) {
      const { fun } = run
      if (!fun || run.freeze > 0) return
      if (fun.name === "crack") cracks.step(run, fun)
      else boo.step(run)
    },
    draw(run: Run, alpha: number) {
      const { fun } = run
      back.visible = fun !== undefined
      front.visible = fun !== undefined
      if (!fun) return
      if (fun.name === "crack") cracks.draw(run, fun, alpha)
      else boo.draw(run, fun, alpha)
      const text = run.ending ? "" : hintOf(run)
      hint.visible = text !== ""
      if (hint.text !== text) hint.text = text
      const { x, y } = placeOf(run.hero, alpha)
      hint.position.set(x, y + 52)
    },
  }
}
