import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type Deed, gold, health, thrift } from "./deed"

const HEIRS = 10
const DAYS = 7

/** What takes more than one heir. */
export const household = {
  fullTable: {
    name: "A Full Table",
    how: `Have ${HEIRS} heirs in the family’s window.`,
    reward: health(4),
    inFamily: ({ family }) => family.length >= HEIRS,
  },
  oneWholeFeather: {
    name: "One Whole Feather",
    how: "Light all of a feather in the tail of the hen.",
    reward: { type: "first", name: "Plume" },
    inFamily: ({ levels }) =>
      (Object.keys(upgrades) as UpgradeName[]).some(
        (name) =>
          upgrades[name].levels > 1 && levels[name] === upgrades[name].levels,
      ),
  },
  todaysCastle: {
    name: "Today’s Castle",
    how: "Win the castle of the day.",
    reward: gold(100),
    inFamily: ({ days }) => days.some(({ hasWon }) => hasWon),
  },
  aWeekAway: {
    name: "A Week Away",
    how: `Visit the castle of the day on ${DAYS} days.`,
    reward: thrift(3),
    inFamily: ({ days }) => days.length >= DAYS,
  },
} satisfies Record<string, Deed>
