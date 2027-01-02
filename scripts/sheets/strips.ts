import { Container, Graphics, Rectangle } from "pixi.js"
import { makeHalosAhead } from "@/src/draw/glass/halo"
import { paintStreaks } from "@/src/draw/glass/streaks"
import { glassOf } from "@/src/draw/hero"
import { createFigure, picturesOf } from "@/src/draw/heroes/figure"
import type { Stage } from "@/src/draw/stage"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { type Beat, pressesOf } from "../film/stage"
import { createFoe } from "@/src/sim/stepFoes"
import { paintAll, type Wanted } from "./glass"
import type { Paper } from "./paper"
import { emptyHall, HALL_FLOOR } from "./runs"

/*
 * How each hero moves: a strip of pictures of each thing that it does, by the real rules.
 * `npm run sheets strips magpie`.
 */

const WIDE = 300
const HIGH = 250
const UNDER = 40
const WALL = "#20264e"
const FLOOR = "#4a5484"
const COLUMNS = 10
/** So many of them fit beside each other on a sheet. */
const SCALE = 0.78

type Take = Readonly<{
  name: string
  beats: readonly Beat[]
  /** The first step that is shown, and how many steps are between two. */
  from: number
  every: number
  /** Somebody stands so many cells ahead, who never stirs. */
  foe?: number
  before?: (run: Run) => void
}>

const high = (run: Run) => {
  const y = 3 * CELL
  Object.assign(run.hero, { y, wasY: y, isGrounded: false })
}
const hit = (run: Run) => {
  Object.assign(run.hero, { move: "hurt", moveSteps: 0, vx: -9, vy: -7 })
  Object.assign(run.hero, { isGrounded: false, safeSteps: 60 })
  run.events.push({
    type: "heroHurt",
    x: run.hero.x,
    y: run.hero.y - 60,
    direction: -1,
  } as never)
}

const TAKES: readonly Take[] = [
  { name: "stands", beats: [[110]], from: 30, every: 8 },
  { name: "stands on", beats: [[460]], from: 300, every: 14 },
  { name: "stands near one", beats: [[100]], from: 30, every: 5, foe: 3 },
  { name: "sets out", beats: [[20], [60, "right"]], from: 20, every: 2 },
  { name: "runs", beats: [[90, "right"]], from: 50, every: 2 },
  {
    name: "turns",
    beats: [
      [12, "left"],
      [30, "right"],
      [40, "left"],
    ],
    from: 41,
    every: 1,
  },
  { name: "stops", beats: [[40, "right"], [40]], from: 40, every: 1 },
  { name: "jumps", beats: [[10], [60, "jump"]], from: 10, every: 1 },
  { name: "flies", beats: [[10], [60, "jump"]], from: 22, every: 3 },
  { name: "lands", beats: [[10], [6, "jump"], [70]], from: 30, every: 2 },
  { name: "lands hard", beats: [[90]], from: 30, every: 2, before: high },
  { name: "dashes", beats: [[20], [3, "dash"], [60]], from: 20, every: 2 },
  ...[0, 1, 2].map((number): Take => ({
    name: `blow ${number + 1}`,
    beats: [
      [20],
      ...Array.from({ length: number }, (): Beat[] => [
        [2, "attack"],
        [18],
      ]).flat(),
      [2, "attack"],
      [60],
    ],
    from: 20 + number * 20,
    every: 2,
    foe: 1.9,
  })),
  {
    name: "blow up",
    beats: [[20], [2, "attack", "up"], [60, "up"]],
    from: 20,
    every: 2,
  },
  {
    name: "blow down",
    beats: [[10], [14, "jump"], [6], [3, "down", "attack"], [70]],
    from: 30,
    every: 3,
  },
  { name: "knack", beats: [[20], [24, "spell"], [60]], from: 20, every: 3 },
  { name: "hurt", beats: [[90]], from: 21, every: 2, before: () => {} },
  { name: "wins", beats: [[130]], from: 22, every: 10 },
  { name: "falls", beats: [[150]], from: 21, every: 5 },
]

const play = (
  stage: Stage,
  name: HeroName,
  { beats, from, every, foe, before, name: what }: Take,
) => {
  const run = emptyHall(name)
  run.heir = { ...run.heir, quirk: "storyteller" }
  run.hero.x = run.hero.wasX = 8 * CELL
  before?.(run)
  if (foe) {
    const one = createFoe("sloshpot", 1, run.hero.x + foe * CELL, HALL_FLOOR)
    Object.assign(one, { health: 9e4, stunSteps: 9e4 })
    run.rooms[run.at].foes = [one]
  }
  const figure = createFigure(glassOf(run))
  const back = new Graphics()
  const set = new Container({ children: [back, figure.view] })
  const keys = pressesOf(beats)
  const shots: HTMLCanvasElement[] = []
  for (let step = 0; shots.length < COLUMNS; step += 1) {
    const pressed: Partial<Input> = keys[step] ?? {}
    stepRun(run, { ...NO_INPUT, ...pressed })
    if (step === 20 && (what === "hurt" || what === "falls")) hit(run)
    if (step === 20 && what === "falls") {
      run.hero.health = 0
      run.ending = "fallen"
    }
    if (step === 20 && what === "wins") {
      run.events.push({ type: "foeFell" } as never)
    }
    figure.rim(0.6)
    figure.step(run)
    figure.draw(run, 1)
    if (step < from || (step - from) % every !== 0) continue
    const { x, y } = run.hero
    const top = Math.min(y, HALL_FLOOR) - HIGH + UNDER
    const frame = new Rectangle(
      Math.round(x - WIDE * 0.47),
      Math.round(top),
      WIDE,
      HIGH,
    )
    back
      .clear()
      .rect(frame.x, frame.y, WIDE, HIGH)
      .fill(WALL)
      .rect(frame.x, HALL_FLOOR, WIDE, 200)
      .fill(FLOOR)
    for (const one of run.rooms[run.at].foes) {
      back.rect(one.x - 30, one.y - 70, 60, 70).fill("#5a4a78")
    }
    makeHalosAhead(stage.app.renderer, { ms: 1000 })
    figure.draw(run, 1)
    const shot = stage.app.renderer.extract.canvas({
      target: set,
      frame,
      resolution: 1,
    })
    shots.push(shot as HTMLCanvasElement)
  }
  set.destroy({ children: true })
  return shots
}

export const layStrips = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  paintStreaks()
  let order = 0
  for (const name of Object.keys(heroes) as HeroName[]) {
    for (const take of TAKES) {
      order += 1
      if (!isMine(order) || !isWanted(`${name} ${take.name}`)) continue
      await paintAll(stage, picturesOf(glassOf(emptyHall(name))))
      const shots = play(stage, name, take)
      const sheet = document.createElement("canvas")
      sheet.width = WIDE * COLUMNS * SCALE
      sheet.height = HIGH * SCALE
      const context = sheet.getContext("2d")
      if (!context) throw new Error("There is no canvas to draw on")
      context.imageSmoothingQuality = "high"
      context.scale(SCALE, SCALE)
      shots.forEach((shot, i) => context.drawImage(shot, i * WIDE, 0))
      paper.add(order, `${name} ${take.name}`, sheet)
    }
  }
}
