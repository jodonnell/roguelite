import { createCrowds } from "./crowds"
import type { Cue } from "./cues"
import { rankOf } from "./first"
import {
  BREATH_SECONDS,
  holdBreath,
  makeWay,
  makeWayToWarn,
  type Output,
  synthAt,
  WARNS_SECONDS,
} from "./output"
import { playCue } from "./play"
import { later } from "./synth"
import { createVoices } from "./voices"

/** Plays what is heard in one step, and sees to it that it doesn't pile up. */
export const createDesk = (context: BaseAudioContext, output: Output) => {
  const voices = createVoices()
  const crowds = createCrowds()
  /** When a heavy blow has last made all else hold its breath. */
  let heldAt = -Infinity
  let warnedAt = -Infinity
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
      if (cue.type === "heavyBlow") {
        // While a warning is heard, the rest is turned down for that one.
        if (now - warnedAt > WARNS_SECONDS) holdBreath(output, now)
        heldAt = now
      }
      const isHeld =
        heldAt === now && ["heavyBlow", "foeHit", "foeFell"].includes(cue.type)
      const own = isHeld ? later(synth, BREATH_SECONDS) : synth
      playCue("voices" in cue ? voices.of(cue.voices, own) : own, cue)
      if (cue.type === "heroHurt") makeWay(output, now)
      if (rank === "warning") {
        makeWayToWarn(output, now)
        warnedAt = now
      }
    },
  }
}
