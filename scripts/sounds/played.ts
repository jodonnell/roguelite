import { createAir } from "@/src/sound/areas/air"
import { createDesk } from "@/src/sound/desk"
import { createConductor } from "@/src/sound/music/conductor"
import { createOutput, type Output, turnTo } from "@/src/sound/output"
import { DIP_SECONDS, DIPPED_MUSIC, waysOf } from "@/src/sound/sound"
import { createStrings } from "@/src/sound/strings"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Told } from "./playing"

/*
 * What one hears while a bot plays: the music and all else, mixed as `sound.ts` does it.
 */

const RATE = 44_100
/** How it is turned up when the game is played for the first time. */
const levels = { all: 8, music: 8, sounds: 10 }
const TURN_STEPS = STEPS_PER_SECOND / 20
export const TOLD_LEAD = 0.1

/** The warnings, the music, and all else. */
const PARTS = 3
/** What comes out of `all` is this much softer than the parts, if nothing bends it. */
export const PARTS_GAIN = (levels.all / 10) ** 2 * 0.6
/** The music goes on from its bus at this level: see `output.ts`. */
const MUSIC_LEVEL = 0.5

/** Lets each part out by itself as well, before anything turns it down. */
const tapParts = (context: BaseAudioContext, output: Output) => {
  const { ranks, rest, music } = output
  const merger = context.createChannelMerger(2 + PARTS)
  merger.connect(context.destination)
  const tap = (from: AudioNode, channel: number, loud: number) => {
    const mono = context.createGain()
    mono.channelCount = 1
    mono.channelCountMode = "explicit"
    mono.gain.value = loud
    from.connect(mono).connect(merger, 0, channel)
  }
  tap(ranks.warning, 2, 1)
  tap(music, 3, MUSIC_LEVEL)
  tap(ranks.hurt, 4, 1)
  tap(rest, 4, 1)
}

/** What is over so long before one begins to listen isn't heard any more. */
const ECHO_SECONDS = 6

/**
 * What is heard of these steps, for both ears. Or only the music of it, or all else. One
 * may begin to listen later: the music knows what was before, but nobody plays it.
 */
export const renderTold = async (
  told: readonly Told[],
  only?: "music" | "sounds" | "apart",
  from = 0,
): Promise<Float32Array[]> => {
  const seconds = told.length / STEPS_PER_SECOND + TOLD_LEAD
  const isApart = only === "apart"
  const sides = isApart ? 2 + PARTS : 2
  const context = new OfflineAudioContext(
    sides,
    Math.ceil(seconds * RATE),
    RATE,
  )
  const output = createOutput(context)
  const silent = only === "music" ? { sounds: 0 } : { music: 0 }
  const left = only && !isApart ? silent : {}
  turnTo(output, { levels: { ...levels, ...left }, isMuted: false })
  if (isApart) tapParts(context, output)
  const seat = context.createGain()
  seat.connect(output.music)
  const strings = await createStrings(context)
  const tell: typeof strings.tell = (asked) => {
    const isOver =
      "note" in asked &&
      asked.note.at + asked.note.seconds < from - ECHO_SECONDS
    if (!isOver) strings.tell(asked)
  }
  const conductor = createConductor(context, { ...strings, tell }, seat)
  const desk = createDesk(context, output)
  const blow = createAir(context, output)
  let dippedUntil = 0
  let isDipped = false

  const hear = ({ cues }: Told) => {
    const now = context.currentTime
    for (const cue of now < from ? [] : cues) {
      desk.play(cue)
      if (cue.type === "revenge") conductor.tell(cue.what)
      const way = waysOf(cue)
      if (way) conductor.makeWay(way)
      if (cue.type === "heroHurt") dippedUntil = now + DIP_SECONDS
    }
    if (now < dippedUntil === isDipped) return
    isDipped = !isDipped
    const loud = isDipped ? DIPPED_MUSIC : 1
    seat.gain.setTargetAtTime(loud, now, isDipped ? 0.02 : 0.25)
  }

  told.forEach((step, i) => {
    const isTurn = i % TURN_STEPS === 0
    if (!isTurn && step.cues.length === 0 && !isDipped) return
    void context.suspend(TOLD_LEAD + i / STEPS_PER_SECOND).then(() => {
      if (isTurn) conductor.play(step.score)
      if (isTurn) blow(step.air)
      hear(step)
      void context.resume()
    })
  })
  const heard = await context.startRendering()
  return Array.from({ length: sides }, (_, side) =>
    heard.getChannelData(side).slice(from * RATE),
  )
}
