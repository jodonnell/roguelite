import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { feed } from "@/src/sim/tricks/honey"
import { ODDMENT_NAMES, type OddmentName } from "./names"
import { secretOf, solve } from "./secret"

/*
 * What the small secrets keep. When the family left by the window, the soup went last,
 * and nobody had time to write down how it is made. The things of the castle have
 * watched, though, and each of them remembers one line.
 */

/** The lines that were found, in the order in which that was. */
export type Recipe = readonly OddmentName[]

/** The whole of it, as it is cooked. */
export const LINES: Readonly<
  Record<OddmentName, Readonly<{ title: string; line: string }>>
> = {
  shadowJar: {
    title: "The Pot",
    line: "Take a pot. If there is none, its shadow will do.",
  },
  fullCup: {
    title: "The Water",
    line: "Carry the water slowly. It used to be somebody's sea.",
  },
  dizzyAunt: {
    title: "The Straight Face",
    line: "Stir with a straight face, and never while standing on your head.",
  },
  porthole: {
    title: "The Salt",
    line: "Salt comes by post. Allow sixty years for delivery.",
  },
  shyPot: {
    title: "The Turnip",
    line: "If the turnip runs away, let it. It will send a friend.",
  },
  heightMarks: {
    title: "The Onions",
    line: "One onion for each finger that a child has grown.",
  },
  hatTree: {
    title: "The Herbs",
    line: "Hang the herbs up high, and forget where.",
  },
  tableForTwo: {
    title: "The Bowls",
    line: "Lay one bowl more than there are people. There always is one.",
  },
  frontRow: {
    title: "The Applause",
    line: "Bow before you taste it. Afterwards nobody can stand up.",
  },
  guestClock: {
    title: "The Time",
    line: "Let it simmer until everybody is back.",
  },
}

export const ALL_LINES = ODDMENT_NAMES.length
export const isWholeRecipe = ({ length }: Recipe) => length === ALL_LINES

/** What a spoonful of the soup heals. */
const SPOONFUL = 12

/**
 * A small secret has been answered. Its line goes into the recipe, and once that is
 * whole, there is a spoonful with each. What else it gives is up to the piece.
 */
export const answerOddment = (
  run: Run,
  piece: Piece,
  { x, y }: Readonly<{ x: number; y: number }> = piece,
) => {
  const laid = secretOf(run, piece)
  const name = ODDMENT_NAMES.find((one) => one === laid?.kind)
  if (!laid || !name || laid.isSolved) return
  solve(run, laid)
  const say = (what: "opens" | "line" | "whole" | "spoon") =>
    run.events.push({ type: "oddment", what, secret: name, x, y })
  say("opens")
  if (isWholeRecipe(run.recipe)) {
    feed(run, SPOONFUL)
    run.events.push({ type: "cake", value: SPOONFUL, x, y })
    say("spoon")
    return
  }
  if (run.recipe.includes(name)) return
  run.recipe = [...run.recipe, name]
  say("line")
  if (isWholeRecipe(run.recipe)) say("whole")
}
