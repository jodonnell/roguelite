import { rankOf } from "@/src/sound/first"
import { createConductor } from "@/src/sound/music/conductor"
import { createOutput, makeWay, synthAt, turnTo } from "@/src/sound/output"
import { playCue } from "@/src/sound/play"
import { BLOWS, DIP_SECONDS, DIPPED_MUSIC, waysOf } from "@/src/sound/sound"
import { createStrings } from "@/src/sound/strings"
import { createVoices } from "@/src/sound/voices"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Told } from "./playing"

/*
 * What one hears while a bot plays: the music and all else, mixed as `sound.ts` does it.
 */

const RATE = 44_100
/** How it is turned up when the game is played for the first time. */
const levels = { all: 8, music: 8, sounds: 10 }
const TURN_STEPS = STEPS_PER_SECOND / 20
const LEAD_SECONDS = 0.1

/** What is heard of these steps, for both ears. Or only the music of it, or all else. */
export const renderTold = async (
  told: readonly Told[],
  only?: "music" | "sounds",
): Promise<Float32Array[]> => {
  const seconds = told.length / STEPS_PER_SECOND + LEAD_SECONDS
  const context = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE)
  const output = createOutput(context)
  const silent = only === "music" ? { sounds: 0 } : { music: 0 }
  turnTo(output, { levels: { ...levels, ...(only && silent) }, isMuted: false })
  const seat = context.createGain()
  seat.connect(output.music)
  const strings = await createStrings(context)
  const conductor = createConductor(context, strings, seat)
  const voices = createVoices()
  let dippedUntil = 0
  let isDipped = false

  const hear = ({ cues }: Told) => {
    const now = context.currentTime
    for (const cue of cues) {
      if (cue.type === "hush") {
        voices.hush(cue.voices, now)
        continue
      }
      const alike = cues.filter(({ type }) => type === cue.type)
      const crowd = BLOWS.has(cue.type) ? alike.length : 1
      const rank = rankOf(cue)
      const synth = synthAt(context, output, cue.side, { crowd, rank })
      playCue("voices" in cue ? voices.of(cue.voices, synth) : synth, cue)
      const way = waysOf(cue)
      if (way) conductor.makeWay(way)
      if (cue.type !== "heroHurt") continue
      makeWay(output, now)
      dippedUntil = now + DIP_SECONDS
    }
    if (now < dippedUntil === isDipped) return
    isDipped = !isDipped
    const loud = isDipped ? DIPPED_MUSIC : 1
    seat.gain.setTargetAtTime(loud, now, isDipped ? 0.02 : 0.25)
  }

  told.forEach((step, i) => {
    const isTurn = i % TURN_STEPS === 0
    if (!isTurn && step.cues.length === 0 && !isDipped) return
    void context.suspend(LEAD_SECONDS + i / STEPS_PER_SECOND).then(() => {
      if (isTurn) conductor.play(step.score)
      hear(step)
      void context.resume()
    })
  })
  const heard = await context.startRendering()
  return [0, 1].map((side) => heard.getChannelData(side))
}
