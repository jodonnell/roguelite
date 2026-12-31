import type { GiftKind } from "./gift"
import { hasWonRoom, tellOf } from "./give"

const PAYS = 8

export const notes: GiftKind = {
  title: "Thank-You Notes",
  does: `Each room you win, a card comes with ${PAYS} gold in it.`,
  counts: { at: -1, fought: 0 },
  step(run, gift) {
    if (!hasWonRoom(run, gift)) return
    run.gold += PAYS
    tellOf(run, gift, "pays", { gold: PAYS })
  },
}
