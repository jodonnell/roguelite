import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import type { Game, Screen } from "@/src/session/game"
import type { Menu } from "@/src/session/menu"
import type { Bindings } from "@/src/session/bindings"
import type { Volume } from "@/src/session/volume"
import { createListener, type Cue, mergeCues } from "./cues"
import { createConductor } from "./music/conductor"
import { type Score, scoreOf } from "./music/score"
import { rankOf } from "./first"
import { createOutput, makeWay, type Output, synthAt, turnTo } from "./output"
import { createMenuListener } from "./menuCues"
import { playCue } from "./play"
import { createStrings } from "./strings"
import { createVoices } from "./voices"

type Sound = Readonly<{
  /** Called after each step of the game, with the buttons held in it. */
  step: (game: Game, buttons: Buttons) => void
}>

/** What is left of the music while the game is paused, and after a hard blow. */
const PAUSED_MUSIC = 0.4
export const DIPPED_MUSIC = 0.3
export const DIP_SECONDS = 0.35

/** These are loud, and many can come at once. Warnings are never turned down. */
export const BLOWS: ReadonlySet<Cue["type"]> = new Set([
  "foeHit",
  "foeFell",
  "clang",
])

/** How often the music goes on. Not by frames: those may be slow or late. */
const MUSIC_TURN_MS = 50
/** What was missed for no longer than this is still heard, a little late. */
const WAKING_STEPS = 20

/** For so many seconds the music makes way for a warning, a strike, and a hit. */
const WAYS: Partial<Record<Cue["type"], number>> = {
  foeWindup: 0.6,
  foeStrike: 0.2,
  foeHit: 0.12,
}
export const waysOf = (cue: Cue) =>
  cue.type === "trap" && cue.act === "windup" ? WAYS.foeWindup : WAYS[cue.type]

/** The music, which makes way for what the hero has to hear. */
const createBand = (context: AudioContext, { music }: Output) => {
  const seat = context.createGain()
  seat.connect(music)
  let conductor: ReturnType<typeof createConductor> | null = null
  let dippedUntil = 0
  let loud = 1
  let score: Score | null = null
  void createStrings(context).then((strings) => {
    conductor = createConductor(context, strings, seat)
  })
  setInterval(() => {
    if (context.state === "running") conductor?.play(score)
  }, MUSIC_TURN_MS)
  return {
    hear(cue: Cue) {
      if (cue.type === "heroHurt") {
        dippedUntil = context.currentTime + DIP_SECONDS
      }
      if (cue.type === "revenge") conductor?.tell(cue.what)
      const seconds = waysOf(cue)
      if (seconds) conductor?.makeWay(seconds)
    },
    step(screen: Screen) {
      const isPaused = screen.name === "run" && screen.isPaused
      const isDipped = context.currentTime < dippedUntil
      const now = isDipped ? DIPPED_MUSIC : isPaused ? PAUSED_MUSIC : 1
      if (now !== loud) {
        const seconds = isDipped ? 0.02 : 0.25
        seat.gain.setTargetAtTime(now, context.currentTime, seconds)
      }
      loud = now
      score = scoreOf(screen)
    },
  }
}

/** Makes all that is heard. Until a key is pressed, a browser lets nothing out. */
export const createSound = (
  game: Game,
  volume: Volume,
  menu: Pick<Menu, "sinceChange" | "isListening" | "note">,
  bindings: Pick<Bindings, "of">,
): Sound => {
  const listen = createListener(game)
  const listenToMenu = createMenuListener(menu, bindings)
  const voices = createVoices()
  let context: AudioContext | null = null
  let output: Output | null = null
  let band: ReturnType<typeof createBand> | null = null
  let held = NO_BUTTONS
  /** What was to be heard while it slept, and how many steps ago that was. */
  let missed: readonly Cue[] = []
  let sinceMissed = 0
  /** The volume that the output was last turned to. */
  let turned = ""

  const turn = () => {
    const wanted = JSON.stringify([volume.levels, volume.isMuted])
    if (!output || wanted === turned) return
    turnTo(output, volume)
    turned = wanted
  }

  const wake = () => {
    if (document.visibilityState === "hidden") return
    if (!context) {
      context = new AudioContext({ latencyHint: "interactive" })
      output = createOutput(context)
      band = createBand(context, output)
      turn()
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
      const heard = listen(now)
      turn()
      sinceMissed += 1
      // While it sleeps its clock stands still, and all would sound at once later.
      if (!context || !output || context.state !== "running") {
        if (heard.length > 0) {
          missed = heard
          sinceMissed = 0
        }
        return
      }
      // The press that wakes it is over before it is awake, but is heard as well.
      const cues = sinceMissed < WAKING_STEPS ? [...missed, ...heard] : heard
      missed = []
      const ofMenu = listenToMenu(volume.sinceChange === 0)
      if (ofMenu) playCue(synthAt(context, output, 0), ofMenu)
      const merged = mergeCues(cues)
      for (const cue of merged) {
        const alike = merged.filter(({ type }) => type === cue.type)
        const crowd = BLOWS.has(cue.type) ? alike.length : 1
        if (cue.type === "hush") {
          voices.hush(cue.voices, context.currentTime)
          continue
        }
        const rank = rankOf(cue)
        const synth = synthAt(context, output, cue.side, { crowd, rank })
        playCue("voices" in cue ? voices.of(cue.voices, synth) : synth, cue)
        band?.hear(cue)
        if (cue.type === "heroHurt") makeWay(output, context.currentTime)
      }
      band?.step(now.screen)
    },
  }
}
