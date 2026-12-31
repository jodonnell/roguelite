import { DRUM_HEIGHT, DRUM_WIDTH } from "@/src/sim/furniture/drum"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"

/*
 * Some doors of the first castle are too high for a jump. Whoever plunges on the drum
 * in front of them is thrown up to them, as a window in the game shows.
 */

type Phase = "rises" | "plunges" | "flies"

export type Drumming = Readonly<{
  /** The place on top of a drum in this room, if it has one. */
  top: () => Readonly<{ x: number; y: number }> | null
  /** Begins, if the hero stands on it, and goes on with it towards this place. */
  play: (towards: number) => Input | null
  isPlaying: () => boolean
  stop: () => void
}>

export const createDrumming = (run: Run): Drumming => {
  let phase: Phase | null = null

  const top = () => {
    const drum = run.rooms[run.at].pieces.find(({ kind }) => kind === "drum")
    return drum ? { x: drum.x, y: drum.y - DRUM_HEIGHT } : null
  }

  return {
    top,
    isPlaying: () => phase !== null,
    stop() {
      phase = null
    },
    play(towards) {
      const { hero } = run
      const skin = top()
      if (!skin) return null
      if (!phase) {
        const isOn =
          hero.isGrounded &&
          hero.y === skin.y &&
          Math.abs(hero.x - skin.x) < DRUM_WIDTH / 2
        if (!isOn || hero.move !== "free") return null
        phase = "rises"
        return { ...NO_INPUT, jump: true }
      }
      if (phase === "rises") {
        if (hero.vy < 0) return { ...NO_INPUT, jump: true }
        phase = "plunges"
        return { ...NO_INPUT, down: true, attack: true }
      }
      if (phase === "plunges") {
        if (hero.vy >= 0 && !hero.isGrounded) return NO_INPUT
        phase = hero.isGrounded ? null : "flies"
      }
      if (hero.isGrounded) phase = null
      if (!phase) return null
      return { ...NO_INPUT, left: towards < hero.x, right: towards > hero.x }
    },
  }
}
