import { enterRoom } from "@/src/sim/doors"
import { lampOf } from "@/src/sim/hidden/leadLamp"
import { createLore } from "@/src/sim/hidden/lore"
import { BED_PART, WORN } from "@/src/sim/hidden/nobody"
import { stepRun } from "@/src/sim/run"
import { newRun } from "../../test/sim/play"
import { gameOf, type Scene } from "./stage"

/* What Nobody has left behind. */

/** What Nobody has left behind, or his bed: its lamp is struck, and then it. */
const ofLead = (part: number) => (): Scene => {
  for (let seed = 1; seed < 60; seed += 1) {
    const worn = part === BED_PART ? [...WORN] : []
    const run = newRun({
      seed,
      part,
      last: BED_PART,
      lore: { ...createLore(), worn, hasWon: true },
      ringer: { name: "Wren", hero: "bellguard", quirk: "goodNapper" },
    })
    const { rooms: built, hero } = run
    const isIt = ({ kind }: { kind: string }) => /^lead|^leftB/.test(kind)
    const at = built.findIndex(({ pieces }) => pieces.some(isIt))
    const piece = built[at]?.pieces.find(isIt)
    if (!piece) continue
    Object.assign(built[at], { foes: [], siege: null, color: 1 })
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    const x = lampOf(piece).x + 64
    Object.assign(hero, { x, wasX: x, y: piece.y, wasY: piece.y, facing: -1 })
    return {
      game: gameOf(run),
      skips: 30,
      steps: 330,
      step: (buttons, step) =>
        stepRun(run, {
          ...buttons,
          attack: (step > 60 && step < 64) || (step > 160 && step < 164),
          left: step > 100 && step < 112,
          down: part === BED_PART && step > 130 && step < 260,
        }),
    }
  }
  throw new Error("No castle has it")
}

export const leadFilms: Readonly<Record<string, () => Scene>> = {
  "lead-hat": ofLead(0),
  "lead-coat": ofLead(1),
  "lead-gloves": ofLead(2),
  "lead-bed": ofLead(BED_PART),
}
