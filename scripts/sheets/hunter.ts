import { Container, Graphics, Rectangle } from "pixi.js"
import { createFoeFigure, picturesOf } from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { makeHalosAhead } from "@/src/draw/glass/halo"
import type { Stage } from "@/src/draw/stage"
import type { Foe } from "@/src/sim/foes/foe"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { paintAll, type Wanted } from "./glass"
import type { Paper } from "./paper"
import { emptyHall, HALL_FLOOR } from "./runs"

/*
 * How the hunter moves: a strip for each of its attacks, from a real fight with a hero who
 * only stands there. Under each picture is the step of the mood that it is in.
 */

const WIDE = 540
const HIGH = 620
const UNDER = 30
const SCALE = 0.62
const COLUMNS = 7
const WALL = "#3a4470"
/** What of each mood is shown, at so many steps, or in such parts of the wind-up. */
const WARNS_AT = [0.1, 0.22, 0.4, 0.62, 0.8, 0.9, 1]
const STRIKES_AT = [1, 4, 8]
const RESTS_AT = [2, 8, 20, 45]
const ATTACKS = ["rush", "turns", "purse", "bites", "drop", "throw", "rain", "baits"]
const LONGEST = 400

const begin = (attack: string) => {
  const run = emptyHall("bellguard")
  run.hunter = null
  const foe = createFoe("vespergilt", 1, 1100, HALL_FLOOR - 60)
  const kept = [{ hero: "miller", name: "Wren", gold: 50 } as const]
  Object.assign(foe, { hoard: { gold: 400, kept, cunning: 0 } })
  run.rooms[run.at].foes = [foe]
  for (let i = 0; i < 300 && foe.attack !== "stands"; i += 1) stepOnce(run)
  Object.assign(foe, { attack, solo: attack, mood: "windup", moodSteps: 0 })
  // So it has nothing left to do in this go, and is seen to rest.
  foe.cracks = attack === "throw" ? 0 : 1
  return { run, foe }
}

const stepOnce = (run: Run) => {
  run.hero.x = 1340
  run.hero.safeSteps = 100
  stepRun(run, NO_INPUT)
  run.freeze = 0
}

/** How long its wind-up is, found out by playing it once. */
const warningOf = (attack: string): number => {
  const { run, foe } = begin(attack)
  let steps = 0
  while (foe.mood === "windup" && steps < LONGEST) {
    stepOnce(run)
    steps += 1
  }
  return steps - 1
}

export const layHunter = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const glass = foeGlasses.vespergilt
  await paintAll(stage, picturesOf(glass))
  for (const [order, attack] of ATTACKS.entries()) {
    if (!isMine(order) || !isWanted(attack)) continue
    const lasts = warningOf(attack)
    const at: Partial<Record<Foe["mood"], readonly number[]>> = {
      windup: WARNS_AT.map((part) => Math.round(part * lasts)),
      strike: STRIKES_AT,
      rest: RESTS_AT,
    }
    const { run, foe } = begin(attack)
    const figure = createFoeFigure(glass, 1)
    const wall = new Graphics().rect(0, 0, WIDE, HIGH).fill(WALL)
    const floor = new Graphics().rect(0, HIGH - UNDER, WIDE, 4).fill("#e0b040")
    const set = new Container({ children: [wall, floor, figure.view] })
    const shots: { shot: HTMLCanvasElement; name: string }[] = []
    const count = WARNS_AT.length + STRIKES_AT.length + RESTS_AT.length
    for (let step = 0; step < LONGEST && shots.length < count; step += 1) {
      const { mood } = foe
      stepOnce(run)
      figure.edge(0.95, 1)
      figure.step(foe, false, run.hero)
      if (foe.mood !== mood && mood === "rest") break
      if (!at[foe.mood]?.includes(foe.moodSteps)) continue
      const x = Math.round(foe.x - WIDE / 2)
      const y = HALL_FLOOR - HIGH + UNDER
      wall.position.set(x, y)
      floor.position.set(x, y)
      figure.draw(foe, 1)
      makeHalosAhead(stage.app.renderer, { ms: 1000 })
      figure.draw(foe, 1)
      const shot = stage.app.renderer.extract.canvas({
        target: set,
        frame: new Rectangle(x, y, WIDE, HIGH),
        resolution: 1,
      }) as HTMLCanvasElement
      shots.push({ shot, name: `${foe.mood} ${foe.moodSteps}` })
    }
    figure.destroy()
    set.destroy({ children: true })
    const sheet = document.createElement("canvas")
    sheet.width = WIDE * SCALE * COLUMNS
    sheet.height = HIGH * SCALE * Math.ceil(shots.length / COLUMNS)
    const context = sheet.getContext("2d")
    if (!context) throw new Error("There is no canvas to draw on")
    context.imageSmoothingQuality = "high"
    context.font = "bold 14px sans-serif"
    context.fillStyle = "#f0e8d0"
    for (const [i, { shot, name }] of shots.entries()) {
      const left = (i % COLUMNS) * WIDE * SCALE
      const top = Math.floor(i / COLUMNS) * HIGH * SCALE
      context.drawImage(shot, left, top, WIDE * SCALE, HIGH * SCALE)
      context.fillText(name, left + 6, top + 16)
    }
    paper.add(order, `${attack}, which warns for ${lasts} steps`, sheet)
  }
}
