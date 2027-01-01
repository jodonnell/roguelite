import { type Deed, gold } from "./deed"

/** What takes more than one ringer. */
export const household = {
  todaysCastle: {
    name: "Today’s Castle",
    how: "Win the castle of the day.",
    reward: gold(100),
    inFamily: ({ days }) => days.some(({ hasWon }) => hasWon),
  },
} satisfies Record<string, Deed>
