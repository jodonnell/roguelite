import type { Feller } from "@/src/sim/feller"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { isLuckyOne } from "./lucky"

/*
 * What the lucky one has from those before: whoever felled the last ringer struts about
 * in the next castle with its hat on, and with half of the gold that was lost. What
 * nobody has got back of that by the end of the run, is the hunter's: see `heaps.ts`.
 */

export type Hat = Readonly<{ hero: HeroName; name: string }>

/** It is never changed in place. */
export type Luck = Readonly<{
  /** Who it is, or null if there is nobody. */
  kind: FoeName | null
  /** Whose hats it has on, the newest last and on top. */
  hats: readonly Hat[]
  gold: number
  /** It didn't do it: it only stood nearby. */
  isClaim: boolean
}>

export const NO_LUCK: Luck = { kind: null, hats: [], gold: 0, isClaim: false }

/** More hats than this nobody can wear. */
export const MOST_HATS = 3

const canBe = (kind: FoeName): boolean => {
  const { isBoss, byCandle } = kindOf(kind)
  return !isBoss && !byCandle && !isHunter({ kind })
}

type Deed = Readonly<{ kind: FoeName; isClaim: boolean; isSame: boolean }>

/** The nearest of those who stood by says that it was them. */
const claimOf = ({ rooms, at, hero }: Run): Deed | null => {
  const far = ({ x, y }: Foe) => Math.hypot(x - hero.x, y - hero.y)
  const [foe] = rooms[at].foes
    .filter((one) => canBe(one.kind))
    .toSorted((a, b) => far(a) - far(b))
  return foe ? { kind: foe.kind, isClaim: true, isSame: isLuckyOne(foe) } : null
}

/**
 * Who boasts of having felled this ringer, if anybody does. Nobody would dare to take it
 * from a lord, and the hunter wears its hats itself.
 */
export const boasterOf = (run: Run): Deed | null => {
  const feller: Feller | null = run.felledBy
  if (run.ending !== "fallen") return null
  if (feller?.type !== "foe") return claimOf(run)
  const { kind, isLucky } = feller
  return canBe(kind) ? { kind, isClaim: false, isSame: !!isLucky } : null
}

/** What the lucky one of this run still has, if nobody got it back. */
export const luckOf = ({ lucky }: Pick<Run, "lucky">): Luck => {
  if (!lucky || lucky.mood === "beaten") return NO_LUCK
  const { foe, hats, gold, isClaim } = lucky
  return { kind: foe.kind, hats, gold, isClaim }
}

/** Who the lucky one is for the next ringer, now that this run is over, with its heap. */
export const luckAfter = (run: Run, gold: number): Luck => {
  const deed = boasterOf(run)
  if (!deed) return NO_LUCK
  const { kind, isClaim, isSame } = deed
  const { hero, name } = run.ringer
  const before = isSame ? luckOf(run).hats : []
  return {
    kind,
    isClaim,
    hats: [...before, { hero, name }].slice(-MOST_HATS),
    gold,
  }
}
