import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { scatterGold } from "@/src/sim/loot"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Choice, Folk, Guest } from "./folk"
import { addDeed } from "./memory"
import { say } from "./say"

const STAKE = 25
/** What he pays for a room without a scratch, and for a quick one. */
const PAYS = { unhurt: 70, quick: 55 } as const
type Bet = keyof typeof PAYS
const isBet = (id: string): id is Bet => id in PAYS

/** A quick room takes so many seconds, and so many more for each foe in it. */
const QUICK_SECONDS = 8
const SECONDS_PER_FOE = 5
/** The time that a wave of foes takes to arrive. */
const SECONDS_PER_WAVE = 3

/** The bet that is on, as it stands. */
export type Standing = Readonly<{
  bet: Bet
  /** The room that it goes for, or null until the hero is in one with foes. */
  room: number | null
  /** The part of the time that is left, from 0 to 1. It is 1 without a hurry. */
  left: number
  pays: number
}>
export const standingOf = ({ state, counts }: Guest): Standing | null =>
  isBet(state)
    ? {
        bet: state,
        room: counts.room < 0 ? null : counts.room,
        left: state === "quick" && counts.time ? counts.left / counts.time : 1,
        pays: PAYS[state],
      }
    : null

const settle = (run: Run, guest: Guest, hasWon: boolean) => {
  const { x, y } = run.hero
  const gold = hasWon ? (standingOf(guest)?.pays ?? 0) : 0
  guest.state = "settled"
  guest.steps = 0
  guest.did = hasWon ? "won" : "lost"
  // It is told where the hero is, as he is a few rooms away.
  say(run, { ...guest, x, y }, guest.did, { gold })
  if (!hasWon) return
  scatterGold(run, gold, x, y - 60)
  addDeed(run, "eft")
}

/** A newt on stilts, who takes bets on how the next room is won. */
export const eft: Folk = {
  name: "Eft Evenhand",
  trade: "bets on how the next room is won",
  home: "theOdds",
  tale: [
    {
      needs: 0,
      lines: [
        "Eft Evenhand. I take bets. Please don't look at the stilts.",
        "You say how the next room is won. I say that it isn't. One of us eats.",
      ],
    },
    {
      needs: 0,
      lines: [
        "I had legs once. Good ones. I put them on a bet with the castle.",
        {
          text: "I said that nobody would ever come to win it back. Then you lot came.",
          mood: "sad",
        },
      ],
    },
    {
      needs: 1,
      lines: [
        "The castle still has my legs. It uses them.",
        {
          text: "How did you think that it moves its rooms about at night? Willpower?",
          mood: "sly",
        },
      ],
    },
    {
      needs: 3,
      lines: [
        "Beaten three times by bell ringers. The castle heard. It laughed plaster.",
        {
          text: "It gave them back! It is tired of walking, it says. Look. Knees!",
          mood: "pleased",
        },
        "Take my luck. I never had any use for it. I only bet.",
      ],
    },
  ],
  keepsake: {
    name: "The Lucky Moth",
    does: "It takes the first hit in every run for you, from now on.",
    wards: 1,
  },
  remembers: {
    left: "#last would not bet. Very sensible. I have never met one since.",
    bet: "#last made a bet and never came to a room. I have had to wait before.",
    won: "#last won a bet here. I ate soup for a week. I bet that it was good soup.",
    lost: "#last lost a bet here. I bought a hat. Then I lost it, on another bet.",
  },
  fell: "#last fell. I had money on it. Not much. I am not a monster.",
  cameHome:
    "#last went home by the basket. Nobody bets on that. I would have lost.",
  won: "#last beat the boss! I had bet my hat. Notice the hat that I don't have.",
  small: [
    "One bet for each castle. I have a problem, but it has rules.",
    "Go on. I will wait here. I bet that I will.",
    "Two to one that you say nothing.",
  ],
  poked: "Not the stilts!",
  supper: "Ten gold that the pudding falls over. Oh, it is good to sit.",
  arrive(_, { counts }) {
    counts.room = -1
  },
  offers(run, guest) {
    if (guest.state !== "") return null
    const isShut = run.gold < STAKE
    const choice = (id: Bet, word: string, how: string): Choice => ({
      id,
      word,
      does: isShut
        ? `A bet is ${STAKE} gold. You have ${run.gold}.`
        : `Pay ${STAKE}. Get ${PAYS[id]} back if ${how}.`,
      isShut,
    })
    return {
      lines: ["So. The next room with enemies in it. What will it be?"],
      choices: [
        choice("unhurt", "Not a scratch", "nothing hurts you in it"),
        choice("quick", "Quick", "you clear it before the sand runs out"),
      ],
    }
  },
  answers(run, guest, id) {
    run.gold -= STAKE
    guest.state = id
    guest.did = "bet"
    say(run, guest, "deal", { gold: -STAKE })
    return {
      lines: [
        {
          text: "It is on. May the best one win. I hope that is me.",
          mood: "sly",
        },
      ],
    }
  },
  step(run, guest) {
    const { state, counts } = guest
    if (!isBet(state) || run.ending) return
    const room = run.rooms[run.at]
    const { siege } = room
    const foes = holdersOf(room)
    if (counts.room < 0) {
      const isLords = foes.some(({ kind }) => kindOf(kind).isBoss)
      if (foes.length === 0 || isLords) return
      counts.room = run.at
      const waves = siege?.waves ?? []
      const seconds =
        QUICK_SECONDS +
        SECONDS_PER_FOE * (foes.length + waves.flat().length) +
        SECONDS_PER_WAVE * waves.length
      counts.time = seconds * STEPS_PER_SECOND
      counts.left = counts.time
      return
    }
    if (counts.room !== run.at) return
    const isHurt = run.events.some(({ type }) => type === "heroHurt")
    counts.left -= 1
    if (state === "unhurt" && isHurt) settle(run, guest, false)
    else if (isWon(room)) settle(run, guest, true)
    else if (state === "quick" && counts.left <= 0) settle(run, guest, false)
  },
}
