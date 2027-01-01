import { type Body, CELLO, VIOLA, VIOLIN } from "./body"
import { createPlayer, type Note, type Person, THICK, THIN } from "./player"

/*
 * All who play a string. They sit in groups, and each group has some desks, for as many
 * lines as it may be asked for at once. All at one desk play the same note, each in
 * a way of their own.
 */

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
    desks: 4,
    players: 3,
    side: 0.1,
    wide: 0.25,
  },
  celli: {
    body: CELLO,
    isThick: true,
    desks: 5,
    players: 3,
    side: 0.42,
    wide: 0.25,
  },
  violin: {
    body: VIOLIN,
    isThick: false,
    desks: 1,
    players: 1,
    side: -0.2,
    wide: 0,
  },
  viola: {
    body: VIOLA,
    isThick: false,
    desks: 1,
    players: 1,
    side: 0.02,
    wide: 0,
  },
  cello: {
    body: CELLO,
    isThick: true,
    desks: 1,
    players: 1,
    side: 0.28,
    wide: 0,
  },
} as const satisfies Record<string, Group>
export type GroupName = keyof typeof GROUPS
export const GROUP_NAMES = Object.keys(GROUPS) as GroupName[]

/** What the players are told. */
export type Told =
  /** `line` is what goes on at one desk, from note to note. */
  | Readonly<{ group: GroupName; line: string; note: Note }>
  /**
   * All bows are lifted at this time, and what was still to come is dropped. Those who
   * play one of the spared lines go on.
   */
  | Readonly<{ at: number; lifts: number; spares?: readonly string[] }>

/** So much two notes at one desk may lie over each other. */
const OVERLAP = 0.08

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
      cents: (isThick ? 13 : 16) + (isAlone ? 6 : 0),
      sways: isAlone ? 0.1 : 0.16,
      hair: isAlone ? 0.07 : 0.035,
    }
    return { place, player: createPlayer(person, sampleRate, random) }
  })
  return { people, line: "", pitch: 0, until: 0 }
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

  /** Whoever plays the line goes on with it, or else who is free and the nearest. */
  const deskFor = (name: GroupName, line: string, { at, pitch }: Note) => {
    const { desks } = groups.find((group) => group.name === name)!
    const same = desks.find((desk) => desk.line === line)
    if (same) return same
    const free = desks.filter(({ until }) => until <= at + OVERLAP)
    const farOf = (desk: (typeof desks)[number]) =>
      desk.pitch ? Math.abs(Math.log2(desk.pitch / pitch)) : 1
    if (free.length > 0) {
      return free.reduce((best, one) => (farOf(one) < farOf(best) ? one : best))
    }
    return desks.reduce((best, one) => (one.until < best.until ? one : best))
  }

  return {
    tell(told: Told) {
      if ("group" in told) {
        const { group, line, note } = told
        const desk = deskFor(group, line, note)
        desk.line = line
        desk.pitch = note.pitch
        desk.until = note.at + note.seconds
        for (const { player } of desk.people) player.ask(note)
        return
      }
      for (const { desks } of groups) {
        for (const desk of desks) {
          if (told.spares?.includes(desk.line)) continue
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
