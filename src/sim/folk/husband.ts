import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { giveWards, weakenLords } from "./boons"
import type { Folk, Guest, Line } from "./folk"
import { addDeed, memoryOf } from "./memory"
import { say } from "./say"

/** What is left of the lord's health after a bad night, and what it carries else. */
const TIRED = 0.88
const PURSE = 60

type Gossip = Readonly<{ fear: string; worth: string; aim: string }>
type Question = keyof Gossip

/** What he has heard of each lord. It is all true. */
const GOSSIP: Partial<Record<FoeName, Gossip>> = {
  tollcrab: {
    fear: "The Tollcrab? Being jumped on. It bears that three times, and then it shouts.",
    worth:
      "The Tollcrab keeps the tolls in its bell. That is why it sounds so full.",
    aim: "The Tollcrab runs at people. Jump, and be where it has already been.",
  },
  butlerfly: {
    fear: "The Butlerfly? Dropping something. He never has. Send his dishes back, and he has to catch them.",
    worth:
      "The Butlerfly never spent a tip. He never got one either, but he kept the saucer.",
    aim: "The Butlerfly? Strike the plates back at him, and let the soup go by. With three in his hands, one tap will do.",
  },
  eiderdowager: {
    fear: "The Eiderdowager? Her own voice. Send a honk back, and she has to swallow it.",
    worth: "The Eiderdowager is all down. But there are rings in the down.",
    aim: "The Eiderdowager sews her way into the air before she flies it. Vain, you see.",
  },
  tallboyar: {
    fear: "The Tallboyar? Whoever jumps on a drawer that rattles. The bottom falls out of it, and he can't breathe.",
    worth:
      "The Tallboyar never threw a thing away. There is gold in him, between the socks.",
    aim: "The Tallboyar? Go up him. Strike the cuff that grabs at you, and it pulls you to the next lock.",
  },
  huffkin: {
    fear: "Huffkin and the Dame? Each other. If he runs into her, they won't speak.",
    worth:
      "Huffkin and the Dame are paid by the hour. It has been a very long hour.",
    aim: "Huffkin and the Dame take turns. Hit the one that rests, and go on. It needs that breath.",
  },
  bridegone: {
    fear: "The Bridegone? Commitment. Don't ask him to hold anything, either.",
    worth:
      "The Bridegone had his wages sent after him. They haven't caught him.",
    aim: "The Bridegone drags his kettles after him. Hit those as he runs, and he is flat on his face.",
  },
  insomniarch: {
    fear: "The Insomniarch? A shout, right into the ear. Wait until he holds it out to you.",
    worth:
      "The Insomniarch keeps his gold in the mattress. It isn't as if he lies on it.",
    aim: "The Insomniarch strikes where it was loud. Be loud, and be off. Or hold quite still.",
  },
  hundredwight: {
    fear: "The Hundredwight? He has a soft spot for his little ones. Send one home, and he sees nothing else.",
    worth:
      "The Hundredwight has never been paid. He took it all in brass weights.",
    aim: "The Hundredwight sits in one pan. Come down hard in the other. Then visit him, briefly.",
  },
  notarantula: {
    fear: "The Notarantula? The cat. She can't get up while it sits on her.",
    worth:
      "The Notarantula keeps the small change of every will. That is three hundred years of it.",
    aim: "The Notarantula reads out what you get. Hit one page, and she gets it herself. One, mind, and no more.",
  },
  stenotaph: {
    fear: "The Stenotaph? His own notes. Strike twice, step aside, and let him read it back.",
    worth:
      "The Stenotaph was paid by the word. He has never spent any of it on himself.",
    aim: "The Stenotaph jumps at where you are. By then it should be where you were.",
  },
}
/** And of one that he hasn't heard of yet. */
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
    const known = lords.map(({ kind }) => GOSSIP[kind]).find((one) => one)
    return { lines: [{ text: (known ?? RUMOR)[id], mood: "sly" }] }
  },
  step(run, guest) {
    if (guest.state !== "aim" || run.at !== run.castle.boss) return
    guest.state = "warned"
    giveWards(run, 1)
  },
}
