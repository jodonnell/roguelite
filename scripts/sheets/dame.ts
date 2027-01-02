import { Container, Graphics, Rectangle } from "pixi.js"
import { createFoeFigure, picturesOf } from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { makeHalosAhead } from "@/src/draw/glass/halo"
import type { Stage } from "@/src/draw/stage"
import type { Foe } from "@/src/sim/foes/foe"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { begin, get, inFight, MIDDLE } from "../../test/sim/foes/duetStage"
import { paintAll, type Wanted } from "./glass"
import type { Paper } from "./paper"

/*
 * How Dame Treble moves: a strip for each thing that she does, from a real fight with a
 * hero who only stands there. Below each picture is her outline, as small as from afar.
 * `told` says how much of that has changed since she stood, right before she lets go.
 */

const WIDE = 660
const HIGH = 520
const UNDER = 40
const SCALE = 0.59
const COLUMNS = 6
const SMALL = 0.16
const WALL = "#3a4470"
const FLOOR = 960
const LONGEST = 420
const WARNS_AT = [0.08, 0.2, 0.34, 0.5, 0.66, 0.8, 0.87, 0.94, 1]

type Show = Readonly<{
  attack: string
  /** What of it is seen, if not its wind-up, strike and rest. */
  idles?: readonly number[]
  strikes?: readonly number[]
  rests?: readonly number[]
  /** With Huffkin, who does it too. */
  isAsOne?: boolean
  isAlone?: boolean
}>

const RESTS = [2, 10, 24, 50, 74]
const SHOWS: readonly Show[] = [
  {
    attack: "timber",
    strikes: [2, 4, 6, 8, 10, 12],
    rests: [4, 30, 84, 92, 98],
  },
  { attack: "scale", strikes: [1, 4, 30, 60, 90], rests: RESTS },
  { attack: "chord", strikes: [1, 4, 10, 30, 42, 60], isAsOne: true },
  { attack: "skylark", strikes: [1, 3, 5, 8, 12], isAsOne: true },
  { attack: "dive", strikes: [1, 4, 8, 12, 16, 18], rests: RESTS },
  {
    attack: "yodel",
    strikes: [2, 12, 24, 52, 60, 74, 100, 112],
    rests: RESTS,
    isAlone: true,
  },
  { attack: "rope", strikes: [1, 20, 40], isAsOne: true },
  { attack: "umbrella", strikes: [1, 20, 60], isAsOne: true },
  {
    attack: "walks",
    idles: [60, 66, 72, 78, 84, 90, 96, 102, 108, 114, 120, 126],
  },
  {
    attack: "stands",
    idles: [20, 50, 80, 110, 140, 170, 200, 230, 260, 290, 320, 350],
  },
  {
    attack: "entrance",
    idles: [4, 20, 40, 60, 80, 96, 104, 112, 120, 128, 140, 148],
  },
  { attack: "grief", idles: [2, 6, 12, 20, 40, 70, 90, 100, 110, 118] },
  { attack: "quarrel", rests: [2, 6, 12, 18, 22, 26, 30, 34, 50, 60, 70, 100] },
  { attack: "flat", rests: [2, 6, 10, 14, 30, 60, 84, 90, 96, 100] },
  { attack: "pant", rests: [2, 8, 16, 24, 32, 40, 48, 56, 64] },
  { attack: "knot", rests: [2, 20, 40, 60, 80] },
]

const start = ({ attack, idles, rests, strikes, isAsOne, isAlone }: Show) => {
  const run = inFight(3)
  const her = begin(run, "treble", attack)
  const him = get(run, "huffkin")
  run.hero.x = MIDDLE + 300
  her.facing = 1
  if (isAsOne) {
    Object.assign(him, { mood: "windup", moodSteps: 0, attack })
    him.x = attack === "chord" || attack === "skylark" ? MIDDLE - 122 : 5 * 60
    him.facing = 1
  }
  if (isAlone) run.rooms[run.at].foes = [her]
  if (isAlone) her.isAlone = true
  if (idles) Object.assign(her, { mood: "idle" })
  if (rests && !strikes) Object.assign(her, { mood: "rest" })
  if (attack === "dive") her.y = 60 + her.height
  return { run, her, him }
}

const pictureOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("There is no canvas to draw on")
  return { canvas, context }
}

export const layDame = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const glass = foeGlasses.treble
  await paintAll(stage, picturesOf(glass))
  for (const [order, show] of SHOWS.entries()) {
    const { attack, idles = [], strikes = [], rests = [] } = show
    if (!isMine(order) || !isWanted(attack)) continue
    const { run, her, him } = start(show)
    const figure = createFoeFigure(glass, 1)
    const back = new Graphics().rect(0, 0, WIDE, HIGH).fill(WALL)
    const floor = new Graphics().rect(0, 0, WIDE, 4).fill("#e0b040")
    const roof = new Graphics().rect(0, -60, WIDE, 60).fill("#201830")
    const box = new Graphics()
    const set = new Container({
      children: [back, floor, roof, box, figure.view],
    })
    const shots: { shot: HTMLCanvasElement; name: string; dark: ImageData }[] =
      []
    const shootAt = (name: string) => {
      const x = Math.round(her.x - WIDE / 2)
      const isHigh = her.y < 600
      const y = isHigh ? 20 : FLOOR - HIGH + UNDER
      back.position.set(x, y)
      floor.position.set(x, FLOOR)
      roof.position.set(x, 60)
      figure.draw(her, 1)
      makeHalosAhead(stage.app.renderer, { ms: 1000 })
      figure.draw(her, 1)
      const take = () =>
        stage.app.renderer.extract.canvas({
          target: set,
          frame: new Rectangle(x, y, WIDE, HIGH),
          resolution: 1,
        }) as HTMLCanvasElement
      box
        .clear()
        .rect(her.x - her.width / 2, her.y - her.height, her.width, her.height)
        .stroke({ color: "#8090c0", width: 1.5 })
      const shot = take()
      box.clear()
      figure.cool()
      const { context } = pictureOf(WIDE * SMALL, HIGH * SMALL)
      for (const one of [back, floor, roof]) one.visible = false
      context.drawImage(take(), 0, 0, WIDE * SMALL, HIGH * SMALL)
      for (const one of [back, floor, roof]) one.visible = true
      const dark = context.getImageData(0, 0, WIDE * SMALL, HIGH * SMALL)
      const { data } = dark
      for (let i = 0; i < data.length; i += 4) {
        data.fill(data[i + 3] > 150 ? 0 : 150, i, i + 3)
        data[i + 3] = 255
      }
      shots.push({ shot, name, dark })
    }
    const lasts =
      strikes.length > 0
        ? (() => {
            const other = start(show)
            let steps = 0
            while (other.her.mood === "windup" && steps < LONGEST) {
              stepRun(other.run, NO_INPUT)
              other.run.hero.safeSteps = 100
              steps += 1
            }
            return steps - 1
          })()
        : 0
    const at: Partial<Record<Foe["mood"], readonly number[]>> = {
      idle: idles,
      windup: WARNS_AT.map((part) => Math.round(part * lasts)),
      strike: strikes,
      rest: rests,
    }
    // Before all else, how she stands.
    const before = { mood: her.mood, attack: her.attack }
    const wasY = her.y
    Object.assign(her, {
      mood: "idle",
      attack: "stands",
      y: FLOOR,
      wasY: FLOOR,
    })
    for (let i = 0; i < 40; i += 1) figure.step(her, false, run.hero)
    if (strikes.length > 0) shootAt("stands")
    Object.assign(her, { ...before, y: wasY, wasY })
    for (let step = 0; step < LONGEST; step += 1) {
      const { mood } = her
      run.hero.safeSteps = 100
      if (attack !== "walks") run.hero.x = her.x + 300
      if (attack === "stands")
        Object.assign(him, { mood: "windup", attack: "chord", moodSteps: 0 })
      if (attack === "stands")
        Object.assign(her, { mood: "idle", moodSteps: step, attack })
      if (attack === "walks")
        Object.assign(her, {
          mood: "idle",
          moodSteps: -99,
          attack: "ready",
          wasX: her.x,
          x: her.x + 4.4,
          facing: 1,
        })
      else stepRun(run, NO_INPUT)
      run.freeze = 0
      figure.edge(0.95, 1)
      figure.step(her, false, run.hero)
      const isDone = mood === "rest" && her.mood !== "rest"
      if (isDone) break
      const now = attack === "walks" ? step : her.moodSteps
      if (at[her.mood]?.includes(now)) shootAt(`${her.mood} ${now}`)
    }
    let told = 0
    if (lasts) {
      const first = shots[0].dark.data
      const last = shots.findLast(({ name }) => name.startsWith("windup"))
      let [all, changed] = [0, 0]
      first.forEach((value, i) => {
        if (i % 4) return
        const other = last?.dark.data[i] ?? 0
        if (value === 0 || other === 0) all += 1
        if (value !== other) changed += 1
      })
      told = Math.round((changed / all) * 100)
      console.info(`motion ${attack}: told ${told}%, warns for ${lasts}`)
    }
    figure.destroy()
    set.destroy({ children: true })
    const [wide, high] = [WIDE * SCALE, HIGH * SCALE]
    const { canvas, context } = pictureOf(
      wide * COLUMNS,
      high * Math.ceil(shots.length / COLUMNS),
    )
    context.imageSmoothingQuality = "high"
    context.font = "bold 14px sans-serif"
    context.fillStyle = "#f0e8d0"
    for (const [i, { shot, name, dark }] of shots.entries()) {
      const left = (i % COLUMNS) * wide
      const top = Math.floor(i / COLUMNS) * high
      context.drawImage(shot, left, top, wide, high)
      context.putImageData(dark, left + 2, top + 20)
      context.fillText(name, left + 6, top + 16)
    }
    paper.add(order, `${attack}: told ${told}%, warns for ${lasts}`, canvas)
  }
}
