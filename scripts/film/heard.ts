import { NO_BUTTONS } from "@/src/session/buttons"
import { createListener, mergeCues } from "@/src/sound/cues"
import { scoreOf } from "@/src/sound/music/score"
import { airOf } from "@/src/sound/areas/air"
import { renderTold, TOLD_LEAD } from "../sounds/played"
import type { Told } from "../sounds/playing"
import type { Scene } from "./stage"

/*
 * What is heard in a scene, made without a speaker, to go with the film of it. The scene is
 * played once more for this, as nothing in it is left to chance.
 */

const RATE = 44_100
/** A piece of music begins softly, so it has gone on for so long before the film does. */
const LEAD_STEPS = 120

const inBytes = (side: Float32Array): string => {
  const whole = Int16Array.from(side, (sample) =>
    Math.round(Math.max(-1, Math.min(1, sample)) * 32_767),
  )
  const bytes = new Uint8Array(whole.buffer)
  const parts: string[] = []
  for (let i = 0; i < bytes.length; i += 32_768)
    parts.push(String.fromCharCode(...bytes.subarray(i, i + 32_768)))
  return btoa(parts.join(""))
}

/** For the left ear and the right one, as whole numbers of 16 bits. */
export const hear = async (scene: Scene): Promise<string[]> => {
  const { game, step, steps, skips = 0, before } = scene
  if (game.screen.name === "run") game.screen.run.step = 60
  step(NO_BUTTONS, 0)
  for (let i = 1; i <= skips; i += 1) step(NO_BUTTONS, i)
  before?.()
  const listen = createListener(game)
  const score = scoreOf(game.screen)
  const told: Told[] = Array.from({ length: LEAD_STEPS }, () => ({
    score,
    air: airOf(game.screen),
    cues: [],
  }))
  for (let at = 0; at < steps; at += 1) {
    step(NO_BUTTONS, at)
    const { screen } = game
    const cues = mergeCues(listen(game))
    told.push({ score: scoreOf(screen), air: airOf(screen), cues })
  }
  const from = TOLD_LEAD + LEAD_STEPS / 60
  const sides = await renderTold(told)
  return sides.map((side) => inBytes(side.slice(from * RATE)))
}
