import { type Body, CELLO, VIOLA, VIOLIN } from "./body"
import { createPlayer, type Note, type Person, THICK, THIN } from "./player"

/*
 * All who play a string. They sit in groups, and each group has some desks, for as many
 * lines as it may be asked for at once. All at one desk play the same note, each in
 * a way of their own.
 */

/** A note as the music asks for it. */
export type Sung = Readonly<{
  pitch: number
  /** From when and for how long it is held, in seconds of the context's clock. */
  at: number
  seconds: number
  loud: number
  /** The pitch that it comes from, if it is bound to the note before. */
  from?: number
}>

type Group = Readonly<{
  body: Body
  isThick: boolean
  desks: number
  /** How many sit at each desk. */
  players: number
  /** Where they sit, from -1, left, to 1, and how far around that. */
  side: number
  wide: number
}>

export const GROUPS = {
  violins: {
    body: VIOLIN,
    isThick: false,
    desks: 4,
    players: 3,
    side: -0.38,
    wide: 0.3,
  },
  violas: {
    body: VIOLA,
    isThick: false,
    desks: 3,
    players: 3,
    side: 0.1,
    wide: 0.25,
  },
  celli: {
    body: CELLO,
    isThick: true,
    desks: 3,
    players: 3,
    side: 0.42,
    wide: 0.25,
  },
  violin: {
    body: VIOLIN,
    isThick: false,
    desks: 1,
    players: 1,
    side: -0.12,
    wide: 0,
  },
  cello: {
    body: CELLO,
    isThick: true,
    desks: 1,
    players: 1,
    side: 0.16,
    wide: 0,
  },
} as const satisfies Record<string, Group>
export type GroupName = keyof typeof GROUPS
export const GROUP_NAMES = Object.keys(GROUPS) as GroupName[]

/** What the players are told. */
export type Told =
  | Readonly<{ group: GroupName; note: Sung }>
  /** All bows are lifted at this time, and what was still to come is dropped. */
  | Readonly<{ at: number; lifts: number }>

/** From so many seconds on, a note is one long bow, and else it is a push. */
const LONG_SECONDS = 1.2
/** A finger is heard to slide if it goes as far as this. */
const FAR = 2 ** (4.5 / 12)
const SLIDE_SECONDS = 0.2
/** So much two notes at one desk may lie over each other. */
const OVERLAP = 0.08

const writtenOf = ({ pitch, at, seconds, loud, from }: Sung): Note => {
  const how = { pitch, at, seconds }
  if (seconds < LONG_SECONDS) {
    const pushed = [loud, loud * 0.85, loud * 0.5] as const
    return { ...how, loud: pushed, bites: 0.045, lifts: 0.12, trembles: 0.3 }
  }
  const leap = from ? Math.max(from / pitch, pitch / from) : 1
  return {
    ...how,
    loud: [loud * (from ? 0.7 : 0.5), loud, loud * 0.5],
    bites: Math.min(0.9, seconds * 0.22),
    lifts: 0.5,
    isBound: from !== undefined,
    slides: leap > FAR ? SLIDE_SECONDS : undefined,
  }
}

const createDesk = (
  { isThick, players }: Group,
  sampleRate: number,
  random: () => number,
) => {
  const isAlone = players === 1
  const spread = (far: number) => (random() * 2 - 1) * far
  const people = Array.from({ length: players }, (_, i) => {
    const place = isAlone ? 0 : (i / (players - 1)) * 2 - 1
    const person: Person = {
      string: isThick ? THICK : THIN,
      off: isAlone ? 0 : place * 5 + spread(2),
      wanders: isAlone ? 3.5 : 5,
      late: isAlone ? 0 : random() * 0.05,
      uneven: isAlone ? 0.01 : 0.03,
      rate: (isThick ? 5.1 : 5.6) + spread(0.35),
      cents: (isThick ? 14 : 17) + (isAlone ? 6 : 0),
      sways: isAlone ? 0.1 : 0.16,
      hair: isAlone ? 0.05 : 0.035,
    }
    return { place, player: createPlayer(person, sampleRate, random) }
  })
  return { people, pitch: 0, until: 0 }
}

/** Chance that costs next to nothing, as each player asks for it in every sample. */
export const createChance = (seed: number) => {
  let now = seed | 1
  return () => {
    now ^= now << 13
    now ^= now >>> 17
    now ^= now << 5
    return (now >>> 0) / 2 ** 32
  }
}

export const createOrchestra = (sampleRate: number, random: () => number) => {
  const groups = GROUP_NAMES.map((name) => {
    const group: Group = GROUPS[name]
    const desks = Array.from({ length: group.desks }, () =>
      createDesk(group, sampleRate, random),
    )
    return { name, group, desks }
  })
  let alone = new Float32Array(0)

  /** Whoever had the note before goes on, or else who is free and the nearest to it. */
  const deskFor = (name: GroupName, { at, pitch, from }: Sung) => {
    const { desks } = groups.find((group) => group.name === name)!
    const free = desks.filter(({ until }) => until <= at + OVERLAP)
    const farOf = (desk: (typeof desks)[number]) =>
      desk.pitch ? Math.abs(Math.log2(desk.pitch / (from ?? pitch))) : 1
    if (free.length > 0) {
      return free.reduce((best, one) => (farOf(one) < farOf(best) ? one : best))
    }
    return desks.reduce((best, one) => (one.until < best.until ? one : best))
  }

  return {
    tell(told: Told) {
      if ("group" in told) {
        const { group, note } = told
        const desk = deskFor(group, note)
        desk.pitch = note.pitch
        desk.until = note.at + note.seconds
        for (const { player } of desk.people) player.ask(writtenOf(note))
        return
      }
      for (const { desks } of groups) {
        for (const desk of desks) {
          desk.until = Math.min(desk.until, told.at)
          for (const { player } of desk.people) player.lift(told.at, told.lifts)
        }
      }
    },
    /** Adds what each group plays from `now` on to its left and its right side. */
    play(sides: readonly (readonly Float32Array[])[], now: number) {
      for (const [nth, { group, desks }] of groups.entries()) {
        const [left, right] = sides[nth]
        if (alone.length !== left.length) alone = new Float32Array(left.length)
        const share = 1 / Math.sqrt(group.players)
        for (const { people } of desks) {
          for (const { place, player } of people) {
            alone.fill(0)
            if (!player.play(alone, now)) continue
            const side = group.side + place * group.wide
            const turn = ((side + 1) * Math.PI) / 4
            const [toLeft, toRight] = [Math.cos(turn), Math.sin(turn)]
            for (let i = 0; i < left.length; i += 1) {
              left[i] += alone[i] * share * toLeft
              right[i] += alone[i] * share * toRight
            }
          }
        }
      }
    },
  }
}
