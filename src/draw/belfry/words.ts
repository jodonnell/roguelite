import type { Tale } from "@/src/session/belfry"
import type { Ancestor } from "@/src/sim/legacy"
import { avengerOf } from "@/src/sim/remembered"
import { lineOf, wonLine } from "../pages/felledLines"
import { LEFT_AT_HOME } from "./leftAtHome"

/*
 * All that is said at the end. There is little of it, as there is much to look at.
 */

export const firstOf = ({ name }: Ancestor): string => name.split(" ")[0]

/** So many as a word, below a hundred. */
const NUMBERS = (
  "no one two three four five six seven eight nine ten eleven twelve thirteen " +
  "fourteen fifteen sixteen seventeen eighteen nineteen"
).split(" ")
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ")
const inWords = (count: number) => {
  const ten = TENS[Math.floor(count / 10) - 2]
  if (!ten) return NUMBERS[count] ?? String(count)
  return count % 10 ? `${ten}-${NUMBERS[count % 10]}` : ten
}

type Told = Readonly<{ name: string; lines: readonly string[] }>

export const stairWords = ["There was one more stair."]

export const bellWords = ({ isFirst }: Tale) =>
  isFirst
    ? [
        "At the top hung a bell of glass. It had gone dark.",
        "It had a pane for each of the ringers.",
      ]
    : ["There were a few more panes to light."]

/** Who was lost, by what, what is left of it, and who has seen to that. */
export const lostWords = (
  lost: Ancestor,
  family: readonly Ancestor[],
): Told & Readonly<{ avenged: string | null }> => {
  const avenger = avengerOf(family, lost)
  return {
    name: lost.name,
    lines: [lineOf(lost.felledBy ?? null, lost.name), LEFT_AT_HOME[lost.quirk]],
    avenged: avenger && `${firstOf(avenger)} has seen to that.`,
  }
}

/** And about all those for whom there is no time. */
export const othersWords = ({ others }: Tale) =>
  others.length === 1
    ? [`And ${others[0].name}, who never liked a fuss.`]
    : ["And all the others, who would like to be mentioned too."]

export const winnerWords = (
  { winner, isFirst }: Tale,
  family: readonly Ancestor[],
): Told => {
  const wins = family.filter(({ hasWon }) => hasWon).length
  const count = family.length
  const took =
    count === 1
      ? "At the first try. We don't talk about it at supper."
      : isFirst
        ? `It took ${inWords(count)} of them to get one up here.`
        : `That makes ${inWords(wins)} who have been up here.`
  return { name: winner.name, lines: [wonLine(winner.name), took] }
}

/** The one joke needs both pictures: this is said inside, and the next outside. */
export const lampWords = ["It had been a poor bell."]
export const outsideWords = ({ isFirst }: Tale) =>
  isFirst ? ["It was a very good lamp."] : ["The lamp was on again."]

export const roadWords = ({ isFirst, told, others }: Tale) => {
  const all = [...told, ...others]
  if (!isFirst) {
    return all.length === 1
      ? [`${firstOf(all[0])} came home by it, and was in time for the soup.`]
      : ["The others came home by it, and were in time for the soup."]
  }
  return all.length === 1
    ? [
        "Whoever was still out could see the way home.",
        `So ${firstOf(all[0])} came. Nobody had said that one couldn't.`,
      ]
    : [
        "Whoever was still out could see the way home.",
        "They all came. Nobody had told them that they couldn't.",
      ]
}

/** So many candles are enough for it to fall asleep: see `endings.ts`. */
const ENOUGH = 10

/** And then? It is what the next ringer goes for. */
export const awakeWords = (
  { isFirst }: Tale,
  candles: number,
  hasMetNobody: boolean,
): string[] => {
  const words = isFirst
    ? [
        "Then it was very quiet. Only the castle couldn't sleep.",
        "Somebody ought to leave a candle at the gate.",
      ]
    : candles === 0
      ? [
          "There was no candle at the gate. The castle had looked twice.",
          "Somebody ought to leave one.",
        ]
      : candles < ENOUGH
        ? [
            `${candles === 1 ? "One candle" : `${candles} candles`} at the gate. The castle had counted.`,
            "It would sleep better with one more.",
          ]
        : [
            "The castle counted the candles, and got as far as seven.",
            "By Tuesday it will have walked off again.",
          ]
  // Only those who have met him know whom this is about.
  return hasMetNobody
    ? [...words, "Nobody said good night. He meant it."]
    : words
}
