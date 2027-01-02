import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { giveBoon, giveWards } from "./boons"
import type { Boon, Folk, Guest, Line, Saying } from "./folk"
import { addDeed } from "./memory"
import { say } from "./say"

type Ware = Readonly<{
  /** How he calls it. */
  what: string
  does: string
  boon?: Boon
  wards?: number
}>
const WARES = {
  breath: {
    what: "a deep breath, hardly used",
    does: "30 more health until you die.",
    boon: { stat: "health", plus: 30 },
  },
  edge: {
    what: "the edge off a very good sword",
    does: "17% more damage until you die.",
    boon: { stat: "damage", times: 7 / 6 },
  },
  moths: {
    what: "two moths with a sense of duty",
    does: "They take the next two hits for you.",
    wards: 2,
  },
} satisfies Record<string, Ware>
export type WareName = keyof typeof WARES
const names = Object.keys(WARES) as WareName[]

/** What he sells today. */
export const wareOf = ({ counts }: Guest): WareName => names[counts.ware]

/** What he wants at first, and after he was asked for less once, twice and so on. */
const PRICES = [90, 75, 60, 45, 30]
/** He puts up with being asked so often, and with a few times more in some castles. */
const LEAST_PATIENCE = 2
const MORE_PATIENCE = 3

/** What he says to each price but the first. */
const SIGHS: readonly Line[] = [
  "#. My mother is ill.",
  "#. She has got worse.",
  "#. That is the bell for her now.",
  "#. We buried her in a cheap hat.",
]

const priceNow = ({ counts }: Guest) => PRICES[counts.asks]

const deal = (run: Run, guest: Guest, line: Line): Saying => {
  const price = priceNow(guest)
  const { does } = WARES[wareOf(guest)]
  const isShut = run.gold < price
  return {
    lines: [line],
    choices: [
      {
        id: "pay",
        word: `Pay ${price}`,
        does: isShut ? `You have ${run.gold} gold.` : does,
        isShut,
      },
      {
        id: "less",
        word: "Ask for less",
        does: "He asks for less, until he sniffs. Ask once more, and he sells nothing.",
      },
    ],
  }
}

/** A hedgehog who sells what heroes have pawned, straight from his quills. */
export const bristow: Folk = {
  name: "Bristow Tack",
  trade: "sells, and can be haggled with",
  home: "lostProperty",
  tale: [
    {
      needs: 0,
      lines: [
        "Bristow Tack. What I sell is stuck to me. It saves on shelves.",
        "You may haggle. But when I sniff, that was my last price.",
      ],
    },
    {
      needs: 0,
      lines: [
        "All of it was pawned. By heroes, mostly. They all mean to come back for it.",
        "I write down when. It is the saddest book I own.",
      ],
    },
    {
      needs: 2,
      lines: [
        "There is a thing right at the bottom that I never show. It itches.",
        {
          text: "It is a paper. The castle signed it itself, in soot. Now forget that.",
          mood: "sly",
        },
      ],
    },
    {
      needs: 3,
      lines: [
        "Here. I have sat on it for long enough. It is a receipt.",
        {
          text: "The castle was paid for. By the ringers. Twice.",
          mood: "sad",
        },
        "I was the clerk. I said that I had lost it. I don't like to be shouted at.",
      ],
    },
  ],
  keepsake: {
    name: "The Receipt",
    does: "Every hero finds 10% more gold, from now on.",
    boon: { stat: "goldShare", times: 1.1 },
  },
  remembers: {
    left: "#last looked, and bought nothing. Looking is free. It should not be.",
    bought: "#last paid. One remembers that. One remembers the amount.",
    asked: "#last asked once too often. I was round for a week.",
  },
  fell: "#last fell, I hear. I have the boots, if they are your size.",
  cameHome:
    "#last went home with a full purse, past my shop. I counted it from here.",
  won: "#last won, I hear. It makes no difference to the price.",
  small: [
    "A pleasure. Mind the quills.",
    "I don't take things back. I only take things.",
    "Still here? So am I. But I live here.",
  ],
  poked: "Mind the stock!",
  supper: "I paid for this supper. Somebody write that down.",
  arrive(run, { counts }) {
    counts.ware = draw(run, names.length)
    counts.patience = LEAST_PATIENCE + draw(run, MORE_PATIENCE)
    counts.asks = 0
  },
  offers(run, guest) {
    if (guest.state !== "") return null
    const { what } = WARES[wareOf(guest)]
    return deal(run, guest, `I have ${what}. For you, ${priceNow(guest)}.`)
  },
  answers(run, guest, id) {
    const { counts } = guest
    if (id === "pay") {
      const { boon, wards = 0 }: Ware = WARES[wareOf(guest)]
      const price = priceNow(guest)
      run.gold -= price
      if (wards) giveWards(run, wards)
      const health = boon ? giveBoon(run, boon) : 0
      guest.state = "sold"
      guest.did = "bought"
      addDeed(run, "bristow")
      say(run, guest, "deal", { gold: -price, health })
      return {
        lines: [{ text: "Sold. Wear it in good health.", mood: "pleased" }],
      }
    }
    if (counts.asks === counts.patience) {
      guest.state = "ball"
      guest.did = "asked"
      say(run, guest, "shuts")
      return { lines: [{ text: "That was it. We are shut.", mood: "cross" }] }
    }
    counts.asks += 1
    const price = String(priceNow(guest))
    const isLast = counts.asks === counts.patience
    const line = isLast
      ? "*Sniff.* #. And that one hurt."
      : SIGHS[counts.asks - 1]
    const text = String(line).replace("#", price)
    return deal(run, guest, { text, mood: isLast ? "cross" : "sad" })
  },
}
