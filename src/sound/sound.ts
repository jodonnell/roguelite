import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import { createListener } from "./cues"
import { createOutput, type Output, synthAt } from "./output"
import { playCue } from "./play"

type Sound = Readonly<{
  /** Called after each step of the game, with the buttons held in it. */
  step: (game: Game, buttons: Buttons) => void
}>

/** Makes all that is heard. Until a key is pressed, a browser lets nothing out. */
export const createSound = (game: Game): Sound => {
  const listen = createListener(game)
  let context: AudioContext | null = null
  let output: Output | null = null
  let held = NO_BUTTONS

  const wake = () => {
    if (document.visibilityState === "hidden") return
    if (!context) {
      context = new AudioContext({ latencyHint: "interactive" })
      output = createOutput(context)
    }
    // It may be refused if this was no key, but a gamepad: the next may do.
    if (context.state !== "running") context.resume().catch(() => {})
  }
  window.addEventListener("keydown", wake)
  window.addEventListener("pointerdown", wake)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (context) wake()
    } else void context?.suspend()
  })

  return {
    step(now, buttons) {
      const names = Object.keys(buttons) as (keyof Buttons)[]
      if (names.some((name) => buttons[name] && !held[name])) wake()
      held = buttons
      const cues = listen(now, buttons)
      // While it sleeps its clock stands still, and all would sound at once later.
      if (!context || !output || context.state !== "running") return
      for (const cue of cues) playCue(synthAt(context, output, cue.side), cue)
    },
  }
}
