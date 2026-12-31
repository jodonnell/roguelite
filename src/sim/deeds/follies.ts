import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type Deed, gold, hasFallen, hasWon, health, thrift } from "./deed"

const HASTY = 30 * STEPS_PER_SECOND
const LOADED = 300
const JARS = 40
const STILL = 60 * STEPS_PER_SECOND
const MISSES = 25
const NEARLY = 0.04
const TO_AND_FRO = 6
const TOO_DEAR = 3
const CAKES = 3
const FINES = 3
const KNOCKS = 15
const FLUNG = 8
const OWN_WORDS = 5

/** Nobody sets out to do these, and nobody is told how. */
export const follies = {
  shortReign: {
    name: "A Short Reign",
    how: "Fall in the first room, in the first half minute.",
    reward: { type: "first", name: "Oops" },
    inRun: (run) =>
      hasFallen(run) && run.at === run.castle.start && run.step < HASTY,
  },
  cantTakeIt: {
    name: "You Can’t Take It with You",
    how: `Fall with ${LOADED} gold in your pockets.`,
    reward: gold(50),
    inRun: (run) => hasFallen(run) && run.gold >= LOADED,
  },
  justANibble: {
    name: "Just a Nibble",
    how: "Eat a honey cake when nothing hurts.",
    reward: { type: "last", name: "Honeycrumb" },
    inRun: (_, { nibbles }) => nibbles > 0,
  },
  springCleaning: {
    name: "Spring Cleaning",
    how: `Break ${JARS} jars in one castle.`,
    reward: gold(70),
    inRun: (_, { jars }) => jars >= JARS,
  },
  stillLife: {
    name: "Still Life with Heir",
    how: "Stand still for a whole minute.",
    reward: { type: "first", name: "Dawdle" },
    inRun: (_, { stillSteps }) => stillSteps >= STILL,
  },
  freshAir: {
    name: "The Air Had It Coming",
    how: `Swing ${MISSES} times in a row at nothing.`,
    reward: gold(25),
    inRun: (_, { misses }) => misses >= MISSES,
  },
  soClose: {
    name: "Nearly",
    how: "Fall when the last lord had almost fallen.",
    reward: health(4),
    inRun: (run, { lordLeft }) => hasFallen(run) && lordLeft < NEARLY,
  },
  seePoint: {
    name: "I See the Point",
    how: "Fall on spikes.",
    reward: { type: "last", name: "Thimble" },
    inRun: (run, { isOnSpikes }) => hasFallen(run) && isOnSpikes,
  },
  whatWasIt: {
    name: "What Did I Come In For?",
    how: `Go to and fro through a door, ${TO_AND_FRO} times in a row.`,
    reward: gold(40),
    inRun: (_, { toAndFro }) => toAndFro >= TO_AND_FRO,
  },
  justLooking: {
    name: "Just Looking",
    how: `Ask Auntie Drizzle for something too dear, ${TOO_DEAR} times.`,
    reward: thrift(2),
    inRun: (_, { tooDear }) => tooDear >= TOO_DEAR,
  },
  pardonMe: {
    name: "Pardon Me",
    how: "Win a castle with the hiccups.",
    reward: { type: "last", name: "Hiccington" },
    inRun: (run) => hasWon(run) && run.heir.quirk === "hiccups",
  },
  fastFood: {
    name: "Fast Food",
    how: `Catch ${CAKES} runaway cakes in one castle.`,
    reward: { type: "first", name: "Crumpet" },
    inRun: (_, { caught }) => caught >= CAKES,
  },
  longOverdue: {
    name: "Long Overdue",
    how: `Be fined ${FINES} times in one castle.`,
    reward: gold(60),
    inRun: (_, { fines }) => fines >= FINES,
  },
  knockKnock: {
    name: "Knock, Knock",
    how: `Hit something ${KNOCKS} times that didn’t mind at all.`,
    reward: { type: "last", name: "Doorknocker" },
    inRun: (_, { clangs }) => clangs >= KNOCKS,
  },
  lightLunch: {
    name: "A Light Lunch",
    how: `Be thrown up by the great scales ${FLUNG} times.`,
    reward: { type: "last", name: "Shuttlecock" },
    inRun: (_, { flung }) => flung >= FLUNG,
  },
  yourWords: {
    name: "Your Words, Not Mine",
    how: `Let the Stenotaph run into his own words ${OWN_WORDS} times.`,
    reward: { type: "last", name: "Blotsworth" },
    inRun: (_, { ownWords }) => ownWords >= OWN_WORDS,
  },
} satisfies Record<string, Deed>
