import type { ShotLook } from "@/src/sim/shots"
import { type LordName, lordNames, lords } from "./index"
import type { Lord, LordShot } from "./lord"

type Shots<L extends LordName> = (typeof lords)[L] extends {
  shots: infer All
}
  ? All
  : Record<never, never>

/** What only this lord throws. */
export type ShotOf<L extends LordName> = {
  [One in L]: keyof Shots<One>
}[L] &
  string

/** What only lords throw. */
export type LordsShot = ShotOf<LordName>

export const lordShots: Readonly<Record<LordsShot, LordShot>> = Object.assign(
  {},
  ...lordNames.map((name) => (lords[name] as Lord).shots),
)

export const lordShotNames = Object.keys(lordShots) as LordsShot[]

/** What a lord says of this shot, if it is one of its own. */
export const lordShotOf = (look: ShotLook): LordShot | undefined =>
  (lordShots as Partial<Record<ShotLook, LordShot>>)[look]
