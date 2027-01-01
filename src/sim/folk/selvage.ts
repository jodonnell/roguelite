import { giveBoon } from "./boons"
import type { Boon, Folk, Memory } from "./folk"
import { addDeed, memoryOf } from "./memory"
import { say } from "./say"

type Cut = Readonly<{ boons: readonly Boon[]; says: string }>
const CUTS: Readonly<Record<string, Cut>> = {
  in: {
    boons: [
      { stat: "health", times: 0.75 },
      { stat: "damage", times: 1.25 },
    ],
    says: "In you go. Lovely and sharp. I will keep the rest of you, if I may.",
  },
  out: {
    boons: [
      { stat: "health", times: 1.4 },
      { stat: "damage", times: 0.85 },
    ],
    says: "Out you go. There is room for a friend in there now.",
  },
}

const listOf = (names: readonly string[]): string => {
  const all = [...new Set(names)]
  const last = all.pop() ?? "Nobody"
  return all.length > 0 ? `${all.join(", ")} and ${last}` : last
}
/** Whoever has left something of themselves here, but no more than fit on a line. */
const liningOf = ({ names }: Memory) => listOf(names.slice(-4))

/** A spider who alters heroes, and sews something large from what is left over. */
export const selvage: Folk = {
  name: "Mistress Selvage",
  trade: "takes in, and lets out",
  home: "theHem",
  tale: [
    {
      needs: 0,
      lines: [
        "Hold still, love. Mistress Selvage. I take people in, and I let them out.",
        "There is always a bit too much of somebody. What is left over, I keep.",
      ],
    },
    {
      needs: 0,
      lines: [
        "What it is for? A coat. Never you mind for whom.",
        { text: "Somebody with a great many shoulders.", mood: "sly" },
      ],
    },
    {
      needs: 2,
      lines: [
        "It wants more sleeves. It always wants more sleeves.",
        "No, love, it is not for me. I only have the eight.",
      ],
    },
    {
      needs: 3,
      lines: [
        {
          text: "There. Done. One coat, for all of you. One at a time, mind.",
          mood: "pleased",
        },
        "In the lining: #names. You fall so much, love. It wanted padding.",
      ],
    },
  ],
  keepsake: {
    name: "The Ringers' Coat",
    does: "All of you have 20 more health, from now on.",
    boon: { stat: "health", plus: 20 },
  },
  remembers: {
    left: "#last would not be pinned. They were coming apart, too.",
    in: "I took #last in. A lovely line. Hardly anything left to hit.",
    out: "I let #last out. Went round corners like a curtain, they say.",
  },
  fell: "#last came back to me in pieces. Good pieces, love. I used them all.",
  cameHome:
    "#last went home with the washing, love. Clean, dry and in one piece.",
  won: "#last won in my stitching. The stitching held. I only mention it.",
  small: [
    "Don't pull at it, love.",
    "One fitting for each castle. The rest has to grow back.",
    "Is it tight? Good. Then it works.",
  ],
  poked: "I have pins, love. I have so many pins.",
  supper: "Eight arms, and still they ask who can pass the salt.",
  offers: (_, guest) =>
    guest.state === ""
      ? {
          lines: ["So. In or out, love? It holds until you fall."],
          choices: [
            {
              id: "in",
              word: "Take me in",
              does: "You hit a quarter harder, and have a quarter less health.",
            },
            {
              id: "out",
              word: "Let me out",
              does: "You have two fifths more health, and hit a seventh softer.",
            },
          ],
        }
      : null,
  answers(run, guest, id) {
    const { boons, says } = CUTS[id]
    const health = boons.reduce((sum, boon) => sum + giveBoon(run, boon), 0)
    guest.state = id
    guest.did = id
    addDeed(run, "selvage")
    say(run, guest, "deal", { health })
    return { lines: [{ text: says, mood: "pleased" }] }
  },
  names: (run) => ({ "#names": liningOf(memoryOf(run, "selvage")) }),
}
