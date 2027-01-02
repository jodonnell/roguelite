import { type Deed, gold, haste, strength } from "./deed"

const AT_ONCE = 3
const BOUNCES = 6
const ROOMS = 3
const SENT_BACK = 6

/** How one fights. */
export const fights = {
  threeAtOnce: {
    name: "Three for One",
    how: "Hit three enemies with one swing.",
    reward: strength(2),
    inRun: (_, { mostStruck }) => mostStruck >= AT_ONCE,
  },
  feetOffFloor: {
    name: "The Floor Is Soup",
    how: `Bounce ${BOUNCES} times without touching the floor.`,
    reward: haste(1),
    inRun: (_, { mostBounces }) => mostBounces >= BOUNCES,
  },
  cleanSleeves: {
    name: "Clean Sleeves",
    how: `Clear ${ROOMS} rooms in a row without getting hurt.`,
    reward: strength(2),
    inRun: (_, { unhurtRooms }) => unhurtRooms >= ROOMS,
  },
  returnToSender: {
    name: "Return to Sender",
    how: `Hit ${SENT_BACK} shots back in one run.`,
    reward: gold(80),
    inRun: (_, { sentBack }) => sentBack >= SENT_BACK,
  },
} satisfies Record<string, Deed>
