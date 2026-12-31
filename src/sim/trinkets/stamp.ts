import { tellOf, type Trinket } from "./trinket"

/** So many blows cost the foe some gold, this much each time. */
const DEBT = 8
export const FINE = 3

/** It says that a foe is overdue: for its next blows it pays the magpie. */
export const stamp: Trinket = {
  name: "Stamp",
  speed: 24,
  gravity: 0,
  size: 40,
  damage: 5,
  lasts: 50,
  meets(run, things, one, what) {
    if (typeof what === "object") things.debts[what.foe.id] = DEBT
    tellOf(run, "stamp", 0.2, one)
    return false
  },
}
