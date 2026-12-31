import type { GiftKind } from "./gift"
import { hasWonRoom, tellOf } from "./give"

/** So much goes back to the pig with each room that is won. */
const AT_A_TIME = 13

export const debt: GiftKind = {
  title: "In Debt to a Pig",
  does: `It takes ${AT_A_TIME} gold for each room you win. What is left, your family owes.`,
  counts: { owes: 0, at: -1, fought: 0 },
  step(run, gift) {
    const { counts } = gift
    if (!hasWonRoom(run, gift)) return
    const paid = Math.min(run.gold, counts.owes, AT_A_TIME)
    if (paid === 0) return
    run.gold -= paid
    counts.owes -= paid
    if (counts.owes === 0) gift.isOver = true
    tellOf(run, gift, gift.isOver ? "is even" : "takes", { gold: -paid })
  },
}

export const wanted: GiftKind = {
  title: "Broke the Bank",
  does: "Everybody hides their purse from you: a quarter less gold.",
  boon: { stat: "goldShare", times: 0.75 },
}

export const credit: GiftKind = {
  title: "Good for It",
  does: "The pig speaks well of you: a fifth more gold.",
  boon: { stat: "goldShare", times: 1.2 },
}
