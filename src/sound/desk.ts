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

/** Heavy blows that follow each other sooner than this are one great noise. */
const APART_SECONDS = 0.9
/** So loud is one that comes right after another. */
const RIGHT_AFTER = 0.3

/** Plays what is heard in one step, and sees to it that it doesn't pile up. */
export const createDesk = (context: BaseAudioContext, output: Output) => {
  const voices = createVoices()
  const crowds = createCrowds()
  /** When a heavy blow has last made all else hold its breath. */
  let heldAt = -Infinity
  let heavyAt = -Infinity
  let warnedAt = -Infinity
  return {
    play(cue: Cue) {
      const now = context.currentTime
      if (cue.type === "hush") {
        voices.hush(cue.voices, now)
        return
      }
      const isHeavy = cue.type === "heavyBlow"
      // The first has the breath and all of the weight, and a hail of them never piles up.
      const rested = Math.min(1, (now - heavyAt) / APART_SECONDS)
      const part = isHeavy ? RIGHT_AFTER + (1 - RIGHT_AFTER) * rested : 1
      const share = crowds.share(cue, now) * part
      if (share === 0) return
      const rank = rankOf(cue)
      const synth = synthAt(context, output, cue.side, { share, rank })
      if (isHeavy && rested === 1) {
        // While a warning is heard, the rest is turned down for that one.
        if (now - warnedAt > WARNS_SECONDS) holdBreath(output, now)
        heldAt = now
      }
      if (isHeavy) heavyAt = now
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
