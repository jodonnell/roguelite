import { Container, Graphics, Rectangle } from "pixi.js"
import {
  createFoeFigure,
  type FoeFigure,
  picturesOf,
} from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { makeHalosAhead } from "@/src/draw/glass/halo"
import type { Stage } from "@/src/draw/stage"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { paintAll, type Wanted } from "./glass"
import type { Paper } from "./paper"
import { emptyHall, HALL_FLOOR } from "./runs"

/*
 * How each common foe moves: a strip of pictures of each thing that it does, from a
 * real fight with a hero who only stands there. The numbers say how much of its picture
 * changes: `alive` while it only stands or walks, and `told` how far the end of its
 * wind-up differs in its outline from how it stands.
 */

const WIDE = 400
const HIGH = 340
const UNDER = 34
const WALL = "#3a4470"
const SMALL = 0.5
/** It is watched from afar for so long, before the hero is brought near. */
const AWAY = 100
const LONGEST = 900
/** What makes one attack: most only need a hero near, others one who jumps or hits. */
const LURES = [
  { off: 210, isJumping: false, isHitting: false },
  { off: 110, isJumping: true, isHitting: false },
  { off: 90, isJumping: true, isHitting: true },
  { off: 0, isJumping: false, isHitting: false },
] as const
type Lure = (typeof LURES)[number]
const COLUMNS = 8

type Strip = { mood: string; at: number[] }

const begin = (kind: FoeName) => {
  const run = emptyHall("bellguard")
  const { flies, hangs, height } = foes[kind] as (typeof foes)["biter"] & {
    hangs?: boolean
  }
  const y = hangs ? HALL_FLOOR - 190 : flies ? HALL_FLOOR - 90 : HALL_FLOOR
  const foe = createFoe(kind, 1, 1300, y)
  run.rooms[run.at].foes = [foe]
  run.hero.x = 300
  return { run, foe, height }
}

const stepOnce = (run: Run, foe: Foe, step: number, lure: Lure) => {
  const { hero } = run
  if (step === AWAY) hero.x = foe.x - lure.off
  const isLured = step > AWAY && foe.mood === "idle"
  if (isLured && lure.isHitting && step % 60 === 0) {
    foe.health -= 1
    foe.isNicked = true
  }
  const jump = isLured && lure.isJumping && step % 40 < 8
  stepRun(run, { ...NO_INPUT, jump })
  run.freeze = 0
  hero.health = Math.max(hero.health, 100)
}

const spread = (from: number, to: number, count = COLUMNS) =>
  Array.from({ length: count }, (_, i) =>
    Math.round(from + ((to - from) * i) / (count - 1)),
  )

/** When it does what, found out by playing it once without any pictures. */
const planWith = (kind: FoeName, lure: Lure): Strip[] => {
  const { run, foe } = begin(kind)
  const found: Record<string, [number, number]> = {}
  let mood = ""
  let from = 0
  for (let step = 0; step < LONGEST; step += 1) {
    stepOnce(run, foe, step, lure)
    if (foe.mood !== mood) {
      if (mood && step > AWAY) found[mood] ??= [from, step - 1]
      mood = foe.mood
      from = step
    }
    if (found.windup && found.strike && found.rest) break
  }
  return [
    { mood: "stands or walks", at: spread(36, 92) },
    ...["windup", "strike", "rest"].flatMap((name) =>
      found[name] ? [{ mood: name, at: spread(...found[name]) }] : [],
    ),
  ]
}

const plan = (kind: FoeName) => {
  const all = LURES.map((lure) => ({ lure, strips: planWith(kind, lure) }))
  const most = Math.max(...all.map(({ strips }) => strips.length))
  return all.find(({ strips }) => strips.length === most) ?? all[0]
}

const shootAt = (stage: Stage, figure: FoeFigure, foe: Foe) => {
  const frame = new Rectangle(
    Math.round(foe.x - WIDE / 2),
    Math.round(foe.y - HIGH + UNDER),
    WIDE,
    HIGH,
  )
  // It stays on one stage, as in the game: it is where it was last seen that it falls.
  const target = figure.view.parent
  const back = target?.children[0]
  back?.position.set(frame.x, frame.y)
  const shot = stage.app.renderer.extract.canvas({
    target: target ?? figure.view,
    frame,
    resolution: 1,
  })
  return shot as HTMLCanvasElement
}

/** Only the foe itself, small and without its lights, to be compared. */
const pixelsOf = (stage: Stage, figure: FoeFigure, foe: Foe) => {
  figure.cool()
  const shot = shootAt(stage, figure, foe)
  const canvas = document.createElement("canvas")
  canvas.width = WIDE * SMALL
  canvas.height = HIGH * SMALL
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("There is no canvas to draw on")
  context.drawImage(shot, 0, 0, canvas.width, canvas.height)
  return context.getImageData(0, 0, canvas.width, canvas.height).data
}
type Pixels = Uint8ClampedArray

const wall = [1, 3, 5].map((at) => parseInt(WALL.slice(at, at + 2), 16))
const isIt = (pixels: Pixels, i: number) =>
  wall.some((value, by) => Math.abs(pixels[i + by] - value) > 42)

/** Which part of two pictures differs, of all that is foe in either. */
const differ = (one: Pixels, other: Pixels, isOutline: boolean) => {
  let all = 0
  let changed = 0
  for (let i = 0; i < one.length; i += 4) {
    const [a, b] = [isIt(one, i), isIt(other, i)]
    if (!a && !b) continue
    all += 1
    if (isOutline) changed += a === b ? 0 : 1
    else {
      const far = [0, 1, 2].some(
        (by) => Math.abs(one[i + by] - other[i + by]) > 36,
      )
      changed += far ? 1 : 0
    }
  }
  return changed / Math.max(1, all)
}

const percent = (part: number) => `${Math.round(part * 100)}%`

export const layMotion = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const kinds = (Object.keys(foeGlasses) as FoeName[]).filter(
    (kind) => !("isBoss" in foes[kind]) && kind !== "vespergilt",
  )
  for (const [order, kind] of kinds.entries()) {
    if (!isMine(order) || !isWanted(kind)) continue
    const glass = foeGlasses[kind]
    await paintAll(stage, picturesOf(glass))
    const { lure, strips } = plan(kind)
    const { run, foe, height } = begin(kind)
    const figure = createFoeFigure(glass, 1)
    const wallBehind = new Graphics().rect(0, 0, WIDE, HIGH).fill(WALL)
    const set = new Container({ children: [wallBehind, figure.view] })
    const rows: HTMLCanvasElement[][] = []
    const shown: Pixels[] = []
    let last: Pixels | null = null
    const { grid } = run.rooms[run.at]
    const shoot = (row: number) => {
      figure.draw(foe, 1)
      makeHalosAhead(stage.app.renderer, { ms: 1000 })
      figure.draw(foe, 1)
      ;(rows[row] ??= []).push(shootAt(stage, figure, foe))
    }
    const end = Math.max(...strips.flatMap(({ at }) => at))
    for (let step = 0; step <= end; step += 1) {
      stepOnce(run, foe, step, lure)
      figure.edge(0.95, 1)
      figure.step(foe, false, run.hero)
      for (const [row, { mood, at }] of strips.entries()) {
        for (const _ of at.filter((one) => one === step)) shoot(row)
        if (!at.includes(step)) continue
        if (row === 0) shown.push(pixelsOf(stage, figure, foe))
        if (mood === "windup" && step === at.at(-1))
          last = pixelsOf(stage, figure, foe)
      }
    }
    // Then it is hit, and falls.
    Object.assign(foe, { mood: "idle", moodSteps: 0, attack: "", vx: 0, vy: 0 })
    Object.assign(foe, { wasX: foe.x, wasY: foe.y })
    for (let i = 0; i < 40; i += 1) figure.step(foe, false, run.hero)
    figure.hit(-foe.facing, false, false)
    const hit = rows.length
    for (let i = 1; i <= 17; i += 1) {
      figure.step(foe, false, run.hero)
      if ([1, 4, 8, 12, 17].includes(i)) shoot(hit)
    }
    figure.shatter({
      direction: -foe.facing,
      isFlashing: false,
      kind,
      height,
      force: 0.3,
    })
    for (let i = 1; i <= 50; i += 1) {
      figure.scatter(grid)
      if ([3, 10, 20, 32, 50].includes(i))
        (rows[hit + 1] ??= []).push(shootAt(stage, figure, foe))
    }
    figure.destroy()
    set.destroy({ children: true })

    const alive =
      shown
        .slice(1)
        .reduce((sum, one, i) => sum + differ(shown[i], one, false), 0) /
      (shown.length - 1)
    const told = last ? differ(shown[0], last, true) : 0
    const sheet = document.createElement("canvas")
    sheet.width = WIDE * COLUMNS
    sheet.height = HIGH * rows.length
    const context = sheet.getContext("2d")
    if (!context) throw new Error("There is no canvas to draw on")
    context.font = "bold 15px sans-serif"
    context.fillStyle = "#f0e8d0"
    const names = [...strips.map(({ mood }) => mood), "hit", "falls"]
    rows.forEach((row, down) => {
      row.forEach((one, i) => context.drawImage(one, i * WIDE, down * HIGH))
      context.fillText(names[down], 8, down * HIGH + 18)
    })
    const numbers = `alive ${percent(alive)}, told ${percent(told)}`
    console.info(`motion ${kind}: ${numbers}`)
    paper.add(order, `${kind}: ${numbers}`, sheet)
  }
}
