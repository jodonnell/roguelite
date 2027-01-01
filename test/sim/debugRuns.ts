import { createGame } from "@/src/session/game"
import type { DebugPlace, Strength } from "@/src/sim/debug"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { fakeStorage } from "../session/fakeStorage"

type Wanted = Readonly<{
  place?: DebugPlace
  hero?: HeroName
  strength?: Strength
  seed?: number
  cannotFall?: boolean
}>

/** A debug run, as the game itself begins it. */
export const beginDebug = ({
  place,
  hero = "bellguard",
  strength = "right",
  seed = 1,
  cannotFall = false,
}: Wanted): Run => {
  const game = createGame({ storage: fakeStorage(), seed })
  const id = place?.id ?? "area 1"
  game.tryOut({ place: id, hero, strength, cannotFall })
  if (game.screen.name !== "run") throw new Error(`Nothing began at ${id}`)
  return game.screen.run
}
