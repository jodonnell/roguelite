import type { Ancestor } from "@/src/sim/legacy"

/** What became of the gold that a ringer had as it fell, for a page that tells it. */
type Account = Readonly<{
  /** All that it had. The next three are what that went to, and no coin is missing. */
  lost: number
  home: number
  lucky: number
  hunter: number
  /** What the first of all had in its boots came home besides. Nobody had seen it. */
  boots: number
}>

export const accountOf = ({ lost = 0, heaps }: Ancestor): Account => {
  const { home: all, lucky, hunter } = heaps ?? { home: 0, lucky: 0, hunter: 0 }
  const home = Math.max(0, lost - lucky - hunter)
  return { lost, home, lucky, hunter, boots: Math.max(0, all - home) }
}
