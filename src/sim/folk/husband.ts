import { type Gossip, lordOf } from "@/src/sim/lords"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { giveWards, weakenLords } from "./boons"
import type { Folk, Guest, Line } from "./folk"
import { addDeed, memoryOf } from "./memory"
import { say } from "./say"

/** What is left of the lord's health after a bad night, and what it carries else. */
const TIRED = 0.88
const PURSE = 60

type Question = keyof Gossip

/** What he says of one that he hasn't heard of yet. For the others see `lords/`. */
const RUMOR: Gossip = {
  fear: "That one? You, by now. I have been talking.",
  worth: "That one has more than it admits. They all do.",
  aim: "That one? At the head, I hear. Do wear one.",
}

/** What he has heard of the one that comes after gold, a tale for each heir. */
const TALES: readonly (readonly Line[])[] = [
  [
    "Has the Vespergilt been to see you? It was her purse once. My wife's.",
    "She never put anything in it. One evening it went out to see to that itself.",
  ],
  [
    "The Vespergilt bit me once. On the frame. It is only gilt.",
    {
      text: "It was so disappointed that I nearly apologized.",
      mood: "sly",
    },
  ],
  [
    "The Vespergilt counts its blows, and then it has to sit and breathe.",
    {
      text: "It counts further for the rich. We all make an effort for the rich.",
      mood: "sly",
    },
  ],
  [
    "Never let the Vespergilt hit you. It keeps what it gets, and feels better.",
    "When its cloak opens, that is the lining. It is very ticklish about the lining.",
  ],
  [
    "It learns, the Vespergilt. One thing from each of yours that it keeps.",
    {
      text: "If it holds its hands before the gold, wait. It wants you to be rude first.",
      mood: "sly",
    },
  ],
]
const ITS_END: readonly Line[] = [
  "You shut the Vespergilt? For good? I heard the clasp from here.",
  { text: "Do look inside for my cuff links.", mood: "pleased" },
]

/** He tells one of them in each castle, after what he was asked. */
const taleFor = (run: Run, { counts }: Guest): readonly Line[] | null => {
  if (!run.hunter || counts.told) return null
  counts.told = 1
  if (run.hunter.isBeaten) return ITS_END
  return TALES[(memoryOf(run, "husband").met + TALES.length - 1) % TALES.length]
}

const lordsOf = ({ rooms, castle }: Run) =>
  rooms[castle.boss].foes.filter(({ kind }) => kindOf(kind).isBoss)

const isQuestion = (id: string): id is Question => id in RUMOR

/** A portrait whose brass plate has lost its second half. He hears everything. */
export const husband: Folk = {
  name: "Somebody's Husband",
  endsAs: "Ottoline's Husband",
  trade: "gossips about the lord at the end",
  home: "galleryOfOne",
  tale: [
    {
      needs: 0,
      lines: [
        "Do come closer. I am Somebody's Husband. It says so on the plate.",
        "It used to say whose. That half fell off.",
      ],
    },
    {
      needs: 0,
      lines: [
        "I remember a wedding. There was a cake as tall as the bride.",
        { text: "I am nearly sure which of the two I married.", mood: "sly" },
      ],
    },
    {
      needs: 2,
      lines: [
        "She could hold a sword, and she could hold a grudge.",
        {
          text: "One day she went in to fetch the castle back. Wait there, she said. So I hang.",
          mood: "sad",
        },
      ],
    },
    {
      needs: 3,
      lines: [
        "That walk, #heir! It has been in front of me all this time. It is hers.",
        "She was the first ringer to go in. She taught the second, and so on, up to you.",
        {
          text: "Stand up straight. No, straighter. There she is.",
          mood: "sad",
        },
      ],
    },
  ],
  keepsake: {
    name: "A Stiff Letter",
    does: "He writes ahead: every lord has a tenth less health, from now on.",
    lords: 0.9,
  },
  remembers: {
    left: "#last said that I hang crooked. I do. I had rather it was not said.",
    asked: "#last asked me one thing, and left without a goodbye. Heroes.",
  },
  fell: "#last went in with my advice, and did not come out. It was good advice.",
  cameHome:
    "#last went home by the washing. I advised it. I advise it to everyone.",
  won: "#last beat the lord! I told everyone. That is, I told the wall.",
  small: [
    "One question for each castle. I am a gentleman, not a newspaper.",
    "I would see you out, but I have no legs. They were extra.",
    "Is my frame straight? Don't tell me.",
  ],
  poked: "Mind the varnish!",
  supper: "They hung me at the head of the table. I can't reach the soup.",
  offers(run, guest) {
    if (guest.state !== "") {
      const lines = taleFor(run, guest)
      return lines && { lines }
    }
    return {
      lines: [
        "You want to hear about the lord at the end. One question, then.",
      ],
      choices: [
        {
          id: "fear",
          word: "What does it fear?",
          does: "It hears of you, and sleeps badly: an eighth less health.",
        },
        {
          id: "worth",
          word: "What does it own?",
          does: `${PURSE} more gold falls out of it.`,
        },
        {
          id: "aim",
          word: "Where does it aim?",
          does: "Its first blow won't hurt you.",
        },
      ],
    }
  },
  answers(run, guest, id) {
    if (!isQuestion(id)) return { lines: [] }
    const lords = lordsOf(run)
    guest.state = id
    guest.did = "asked"
    addDeed(run, "husband")
    if (id === "fear") weakenLords(run, TIRED)
    if (id === "worth" && lords[0]) lords[0].purse += PURSE
    say(run, guest, "deal", { gold: id === "worth" && lords[0] ? PURSE : 0 })
    const known = lords
      .map(({ kind }) => lordOf(kind)?.gossip)
      .find((one) => one)
    return { lines: [{ text: (known ?? RUMOR)[id], mood: "sly" }] }
  },
  step(run, guest) {
    if (guest.state !== "aim" || run.at !== run.castle.boss) return
    guest.state = "warned"
    giveWards(run, 1)
  },
}
