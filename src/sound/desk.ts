import { createCrowds } from "./crowds"
import type { Cue } from "./cues"
import { rankOf } from "./first"
import { makeWay, makeWayToWarn, type Output, synthAt } from "./output"
import { playCue } from "./play"
import { createVoices } from "./voices"

/** Plays what is heard in one step, and sees to it that it doesn't pile up. */
export const createDesk = (context: BaseAudioContext, output: Output) => {
  const voices = createVoices()
  const crowds = createCrowds()
  return {
    play(cue: Cue) {
      const now = context.currentTime
      if (cue.type === "hush") {
        voices.hush(cue.voices, now)
        return
      }
      const share = crowds.share(cue, now)
      if (share === 0) return
      const rank = rankOf(cue)
      const synth = synthAt(context, output, cue.side, { share, rank })
      playCue("voices" in cue ? voices.of(cue.voices, synth) : synth, cue)
      if (cue.type === "heroHurt") makeWay(output, now)
      if (rank === "warning") makeWayToWarn(output, now)
    },
  }
}
