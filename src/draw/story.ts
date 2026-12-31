import type { Text } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "./stage"
import { words } from "./words"

/** What a storyteller says, with # for who it is about. */
const LINES: Partial<Record<GameEvent["type"], readonly string[]>> = {
  room: [
    "And so our hero came to yet another room.",
    "The door creaked, as doors in stories do.",
    "Nobody had dusted here for a hundred years.",
  ],
  foeFell: [
    "And that was the end of the #.",
    "The # had not expected this page.",
    "One # fewer, and nobody wept.",
  ],
  heroHurt: [
    "Ouch, said our hero, in so many words.",
    "It hurt, but it made for a better story.",
  ],
  cake: ["There was cake. There is always time for cake."],
  slam: ["Down came our hero, and the floor remembered it."],
}
const SHOWN_STEPS = 170

type Story = Readonly<{ view: Text; step: (run: Run) => void }>

const isBoss = (kind: FoeKind) => !!kind.isBoss

/** Tells the tale of an heir who is a storyteller. */
export const createStory = (): Story => {
  const view = words("", STAGE_WIDTH / 2, 1034, {
    size: 36,
    color: "#fff8e4",
    hasEdge: true,
  })
  let left = 0
  let told = 0
  return {
    view,
    step({ heir, events, rooms, at }) {
      left = Math.max(0, left - 1)
      for (const event of events) {
        const lines = LINES[event.type]
        // It finishes a sentence before the next, unless somebody falls.
        if (!lines || (left > 60 && event.type !== "foeFell")) continue
        const who = event.type === "foeFell" ? foes[event.kind].name : ""
        view.text = lines[told % lines.length].replace("#", who)
        told += 1
        left = SHOWN_STEPS
      }
      const isBossHere = rooms[at].foes.some(({ kind }) => isBoss(foes[kind]))
      view.visible = heir.quirk === "storyteller" && left > 0 && !isBossHere
      view.alpha = Math.min(1, left / 30)
    },
  }
}
