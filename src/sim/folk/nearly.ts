import { scatterGold } from "@/src/sim/loot"
import { draw } from "@/src/sim/random"
import type { Folk, Guest } from "./folk"
import { addDeed } from "./memory"
import { say } from "./say"

export const JARS = ["left", "middle", "right"] as const
/** How far each jar stands from him, and where its gold comes out. */
export const JARS_FROM = [-660, -500, -340] as const
const GOLD = 45

/** What a label says: that the gold is in a jar, or that it isn't. */
type Claim = Readonly<{ jar: number; isThere: boolean }>
type Puzzle = Readonly<{
  labels: readonly string[]
  /** Which jar has the gold, and which has the lie on it. */
  prize: number
  liar: number
}>

const CLAIMS: readonly Claim[] = JARS.flatMap((_, jar) => [
  { jar, isThere: true },
  { jar, isThere: false },
])

/** As the jar itself would say it. */
const textOf = ({ jar, isThere }: Claim, own: number): string => {
  if (jar === own) return isThere ? "Me!" : "Not me."
  return isThere ? `The ${JARS[jar]} one.` : `Not the ${JARS[jar]} one.`
}

/** All sets of labels with a single lie on them, which give away just one jar. */
const PUZZLES: readonly Puzzle[] = CLAIMS.flatMap((a) =>
  CLAIMS.flatMap((b) =>
    CLAIMS.flatMap((c) => {
      const claims = [a, b, c]
      const liarsIf = (prize: number) =>
        claims.flatMap(({ jar, isThere }, own) =>
          (jar === prize) === isThere ? [] : [own],
        )
      const fitting = JARS.flatMap((_, prize) => {
        const liars = liarsIf(prize)
        return liars.length === 1 ? [{ prize, liar: liars[0] }] : []
      })
      const [found] = fitting
      const labels = claims.map(textOf)
      const isDull = new Set(labels).size < labels.length
      return fitting.length === 1 && !isDull ? [{ labels, ...found }] : []
    }),
  ),
)

export const puzzleOf = ({ counts }: Guest): Puzzle => PUZZLES[counts.puzzle]

/** A badger with a paper crown, who tells the truth two times out of three. */
export const nearly: Folk = {
  name: "Duke Nearly",
  trade: "is never quite honest",
  home: "nearlyThrone",
  tale: [
    {
      needs: 0,
      lines: [
        "Kneel! Or don't. I am the Duke of Nearly Everything.",
        "I have three jars, and gold in one of them. I wrote the labels myself.",
      ],
    },
    {
      needs: 0,
      lines: [
        "I may have said that I was a duke. I am an admiral.",
        {
          text: "The sea was here, before. Don't ask the others.",
          mood: "sly",
        },
      ],
    },
    {
      needs: 1,
      lines: [
        "Fine. I was the boot boy. But I was very nearly the cook.",
        {
          text: "I once told the castle a lie, and it believed me. Hence all the moving.",
          mood: "sad",
        },
      ],
    },
    {
      needs: 3,
      lines: [
        "You caught me three times. So here is a true one. It is my first. Be kind.",
        "The castle asked who had its crown. I said: I saw it in another room.",
        {
          text: "It has been looking in other rooms ever since. Here. It was in my boot.",
          mood: "sad",
        },
      ],
    },
  ],
  keepsake: {
    name: "The Castle's Crown",
    does: "All of you do 10% more damage, from now on.",
    boon: { stat: "damage", times: 1.1 },
  },
  remembers: {
    left: "#last left without playing. I was winning, too.",
    caught: "#last saw right through me. There was very little in the way.",
    fooled: "#last has a button of mine. I want it back. I don't.",
  },
  fell: "#last is very well, I hear. That is a lie, but it is a kind one.",
  cameHome:
    "#last went home in the royal basket. I lent it. It is not my basket.",
  won: "#last won? I taught them all of it. Some of it. I waved.",
  small: [
    "The jars are empty now. That one is true, sadly.",
    "I would show you the treasury, but it is being polished.",
    "My moustache? Real. Don't lean on it.",
  ],
  poked: "I am royalty! Nearly.",
  supper: "I cooked all of this. I stirred it. I watched somebody stir it.",
  arrive(run, { counts }) {
    counts.puzzle = draw(run, PUZZLES.length)
    counts.lifted = -1
  },
  offers: (_, guest) =>
    guest.state === ""
      ? {
          lines: [
            "One label lies. The other two would not dare. Where is the gold?",
          ],
          choices: JARS.map((jar, i) => ({
            id: jar,
            word: `The ${jar} one`,
            does: `Its label says: “${puzzleOf(guest).labels[i]}” You can lift one, for nothing.`,
          })),
        }
      : null,
  answers(run, guest, id) {
    const { prize } = puzzleOf(guest)
    const lifted = JARS.findIndex((jar) => jar === id)
    const isRight = lifted === prize
    guest.state = "lifted"
    guest.steps = 0
    guest.counts.lifted = lifted
    guest.did = isRight ? "caught" : "fooled"
    say(run, guest, isRight ? "won" : "lost", { gold: isRight ? GOLD : 0 })
    if (!isRight) {
      return {
        lines: [
          {
            text: "A button! That is nearly a coin. Keep it.",
            mood: "pleased",
          },
        ],
      }
    }
    addDeed(run, "nearly")
    scatterGold(run, GOLD, guest.x + JARS_FROM[lifted], guest.y - 60)
    return {
      lines: [
        { text: "What? Who told... Yes. Well done. I let you.", mood: "cross" },
      ],
    }
  },
}
