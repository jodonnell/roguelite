import type { GameEvent } from "@/src/sim/events"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Comfort } from "./comfort"
import type { Game } from "./game"
import type { Pad } from "./pads"

/** One motor is heavy and slow, and the other light and quick. From 0 to 1. */
type Shake = Readonly<{ ms: number; heavy: number; light: number }>

/** What is felt in the hands. All else is only seen and heard. */
const FELT: Partial<Record<GameEvent["type"], Shake>> = {
  clang: { ms: 40, heavy: 0, light: 0.6 },
  foeHit: { ms: 50, heavy: 0.2, light: 0.4 },
  foeFell: { ms: 90, heavy: 0.5, light: 0.4 },
  bounce: { ms: 70, heavy: 0.4, light: 0.2 },
  slam: { ms: 110, heavy: 0.6, light: 0.2 },
  moth: { ms: 90, heavy: 0.1, light: 0.5 },
  thud: { ms: 150, heavy: 0.6, light: 0.1 },
  crack: { ms: 220, heavy: 0.9, light: 0.5 },
  heroHurt: { ms: 200, heavy: 0.9, light: 0.6 },
}
const strengthOf = ({ heavy, light }: Shake) => heavy + light / 2

/** The strongest of all that happened at once. */
export const shakeOf = (events: readonly GameEvent[]): Shake | null =>
  events
    .flatMap(({ type }) => FELT[type] ?? [])
    .reduce<Shake | null>(
      (most, one) => (most && strengthOf(most) >= strengthOf(one) ? most : one),
      null,
    )

type Motors = Readonly<{
  vibrationActuator?: Readonly<{
    playEffect?: (
      type: "dual-rumble",
      effect: Readonly<{
        duration: number
        strongMagnitude: number
        weakMagnitude: number
      }>,
    ) => Promise<unknown>
  }> | null
}>

type RumbleOptions = Readonly<{
  comfort: Pick<Comfort, "rumble">
  /** The gamepad that is in use, if there is one. */
  pad: () => (Pad & Motors) | null
}>

type Rumble = Readonly<{
  /** Called after each step of the game. */
  step: (game: Pick<Game, "screen">) => void
  /** Lets it be felt how strong it is now. */
  show: () => void
}>

/** Shakes the gamepad that is in use, shortly, when a blow lands. */
export const createRumble = ({ comfort, pad }: RumbleOptions): Rumble => {
  /** The events that were felt already: while it is paused, they are still there. */
  let felt: readonly GameEvent[] = []
  let now: { shake: Shake; steps: number } | null = null

  const play = (shake: Shake) => {
    // A light one doesn't break off a heavy one that still goes on.
    if (now && strengthOf(now.shake) > strengthOf(shake)) return
    const { vibrationActuator } = pad() ?? {}
    if (comfort.rumble === 0 || !vibrationActuator?.playEffect) return
    now = { shake, steps: (shake.ms / 1000) * STEPS_PER_SECOND }
    vibrationActuator
      .playEffect("dual-rumble", {
        duration: shake.ms,
        strongMagnitude: shake.heavy * comfort.rumble,
        weakMagnitude: shake.light * comfort.rumble,
      })
      .catch(() => {
        // Not all of them can.
      })
  }

  return {
    step({ screen }) {
      if (now) {
        now.steps -= 1
        if (now.steps <= 0) now = null
      }
      if (screen.name !== "run" || screen.isPaused) return
      const { events } = screen.run
      if (events === felt) return
      felt = events
      const shake = shakeOf(events)
      if (shake) play(shake)
    },
    show: () => play({ ms: 180, heavy: 0.7, light: 0.5 }),
  }
}
