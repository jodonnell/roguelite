import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import type { Bindings } from "@/src/session/bindings"
import type { Game, Screen } from "@/src/session/game"
import type { Menu } from "@/src/session/menu"
import type { Volume } from "@/src/session/volume"
import { createListener, type Cue, mergeCues } from "./cues"
import { createConductor } from "./music/conductor"
import { type Kit, makeKit } from "./music/kit"
import { createStrings } from "./strings"
import { type Score, scoreOf } from "./music/score"
import { createMenuListener, playMenu } from "./pages/keys"
import { createOutput, type Output, synthAt, turnTo } from "./output"
import { playCue } from "./play"
import { createVoices, type Maker } from "./voices"

type Sound = Readonly<{
  /** Called after each step of the game, with the buttons held in it. */
  step: (game: Game, buttons: Buttons) => void
}>

/** What is left of the music while the game is paused, and after a hard blow. */
const PAUSED_MUSIC = 0.4
const DIPPED_MUSIC = 0.3
const DIP_SECONDS = 0.35

/** These are loud, and many can come at once. Warnings are never turned down. */
const BLOWS: ReadonlySet<Cue["type"]> = new Set(["foeHit", "foeFell", "clang"])

/** Who makes the sounds of the options: none goes on when another begins. */
const MENU: readonly Maker[] = ["menu"]

/** How often the music goes on. Not by frames: those may be slow or late. */
const MUSIC_TURN_MS = 50
/** What was missed for no longer than this is still heard, a little late. */
const WAKING_STEPS = 20

/** So long the music makes way for a warning, a strike, and a blow that lands. */
const WAYS: Partial<Record<Cue["type"], number>> = {
  foeWindup: 0.6,
  foeStrike: 0.2,
  foeHit: 0.12,
}

/** The music, which makes way for what the hero has to hear. */
const createBand = (
  context: AudioContext,
  output: Output,
  whenMade: Promise<Kit>,
) => {
  const seatIn = (to: AudioNode) => {
    const seat = context.createGain()
    seat.connect(to)
    return seat
  }
  const dry = seatIn(output.music)
  const hall = seatIn(output.musicHall)
  let conductor: ReturnType<typeof createConductor> | null = null
  let dippedUntil = 0
  let loud = 1
  let score: Score | null = null
  void Promise.all([whenMade, createStrings(context)]).then(
    ([kit, strings]) => {
      conductor = createConductor(context, kit, strings, { dry, hall })
    },
  )
  setInterval(() => {
    if (context.state === "running") conductor?.play(score)
  }, MUSIC_TURN_MS)
  return {
    hear(cue: Cue) {
      const { type } = cue
      if (type === "heroHurt") dippedUntil = context.currentTime + DIP_SECONDS
      const isTrapUp = type === "trap" && cue.act === "windup"
      const seconds = isTrapUp ? WAYS.foeWindup : WAYS[type]
      if (seconds) conductor?.makeWay(seconds)
    },
    step(screen: Screen) {
      const isPaused = screen.name === "run" && screen.isPaused
      const isDipped = context.currentTime < dippedUntil
      const now = isDipped ? DIPPED_MUSIC : isPaused ? PAUSED_MUSIC : 1
      if (now !== loud) {
        const seconds = isDipped ? 0.02 : 0.25
        for (const { gain } of [dry, hall]) {
          gain.setTargetAtTime(now, context.currentTime, seconds)
        }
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
  menu: Menu,
  bindings: Bindings,
): Sound => {
  const listen = createListener(game)
  const listenToMenu = createMenuListener(menu, bindings)
  const voices = createVoices()
  // These need no key, and are ready by the time of the first one.
  const whenMade = makeKit()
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
      band = createBand(context, output, whenMade)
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
      const ofMenu = listenToMenu()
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
      const chosen = volume.sinceChange === 0 ? "chose" : null
      const what = ofMenu ?? chosen
      if (what) {
        // A key that is refused is no reason to stop waiting for one.
        if (!menu.isListening) voices.hush(MENU, context.currentTime)
        playMenu(voices.of(MENU, synthAt(context, output, 0)), what)
      }
      const merged = mergeCues(cues)
      for (const cue of merged) {
        const alike = merged.filter(({ type }) => type === cue.type)
        const crowd = BLOWS.has(cue.type) ? alike.length : 1
        if (cue.type === "hush") {
          voices.hush(cue.voices, context.currentTime)
          continue
        }
        const synth = synthAt(context, output, cue.side, crowd)
        playCue("voices" in cue ? voices.of(cue.voices, synth) : synth, cue)
        band?.hear(cue)
      }
      band?.step(now.screen)
    },
  }
}
