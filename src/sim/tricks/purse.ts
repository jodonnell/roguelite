import { boxOf, overlaps } from "@/src/sim/body"
import { mightOf, nip } from "@/src/sim/finds/harm"
import { spillGold } from "@/src/sim/loot"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { show } from "./around"

/** They fly at the middle of the hero, which is just above the smaller foes. */
const BITES_WITHIN = 24

/** Has coins on their way to the hero bite the first foe that they meet. */
export const biteWithCoins = (run: Run) => {
  const { stats, rooms, at } = run
  if (stats.coinBite === 0) return
  for (const coin of rooms[at].loot) {
    if (coin.look !== "coin" || !coin.isTaken || coin.hasBitten) continue
    const { left, right, top, bottom } = boxOf(coin)
    const box = {
      left: left - BITES_WITHIN,
      right: right + BITES_WITHIN,
      top: top - BITES_WITHIN,
      bottom: bottom + BITES_WITHIN,
    }
    const foe = rooms[at].foes.find((one) =>
      boxesOf(one).some((part) => overlaps(box, part)),
    )
    if (!foe) continue
    coin.hasBitten = true
    nip(run, foe, mightOf(run) * stats.coinBite, coin.wasX)
  }
}

/** A room that has just been won pays for it, where its last foe fell. */
export const payRoom = (run: Run) => {
  const { stats, rooms, at, events, ending } = run
  const last = rooms[at].fallen.at(-1)
  if (stats.roomPay === 0 || !last || ending || !isWon(rooms[at])) return
  if (!events.some(({ type }) => type === "foeFell")) return
  show(run, "deepPurse", "pays", last)
  spillGold(run, stats.roomPay, last.x, last.y)
}
