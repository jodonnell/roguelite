import { type Deed, gold, haste, strength } from "./deed"

const AT_ONCE = 3
const BOUNCES = 6
const ROOMS = 3
const SENT_BACK = 6

/** How one fights. */
export const fights = {
  threeAtOnce: {
    name: "Three for One",
    how: "Hit three foes with one swing.",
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
    how: `Win ${ROOMS} rooms in a row without being hurt.`,
    reward: strength(2),
    inRun: (_, { unhurtRooms }) => unhurtRooms >= ROOMS,
  },
  returnToSender: {
    name: "Return to Sender",
    how: `Hit ${SENT_BACK} shots back in one castle.`,
    reward: gold(80),
    inRun: (_, { sentBack }) => sentBack >= SENT_BACK,
  },
  crownsOff: {
    name: "Hats Off",
    how: "Take the crown off a champion.",
    reward: gold(60),
    inRun: (_, { champions }) => champions > 0,
  },
} satisfies Record<string, Deed>
