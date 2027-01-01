import type { Player } from "@/src/session/replay/play"

/*
 * What the watchers make of a run: lines in the order of time, moments that are worth a
 * look, and counts for all of it.
 */

/** Something that is told, by the step of the replay in which it was. */
type Line = Readonly<{ step: number; text: string }>

export type Moment = Line &
  Readonly<{
    /** What kind of moment it is. Of each kind only a few are told at the end. */
    kind: string
    /** How much it is worth a look: about 1 for what is common, and 10 for an end. */
    worth: number
  }>

/** One stay in a room, from coming in to going out. */
export type Visit = {
  room: number
  template: string
  part: number
  /** How often the hero had been in it before. */
  before: number
  from: number
  to: number
  healthIn: number
  healthOut: number
  healthMost: number
  goldIn: number
  goldOut: number
  /** The foes that were there when it came in. */
  foes: string[]
  felled: string[]
  isWon: boolean
  swings: number
  /** Of those that were near a foe, how many met none. */
  misses: number
  hits: number
  clangs: number
  dashes: number
  /** Attacks of foes that came near, and didn't hit. */
  dodged: number
  hurts: number
  lost: number
  /** How often a key was pressed that did nothing, by what it was for. */
  useless: Map<string, number>
  lines: Line[]
}

/** One way that foes or the castle can hurt. */
type Threat = { came: number; hit: number; lost: number }

export type Story = {
  visits: Visit[]
  moments: Moment[]
  threats: Map<string, Threat>
  /** What lay about, and was still there in the end. */
  left: Line[]
}

/** Looks at a run step by step. */
export type Watcher = Readonly<{
  /** Called before each step. */
  before?: (player: Player) => void
  /** Called after it, before the run may go on into the next part. */
  after: (run: Player["run"], step: number) => void
  /** Called after the last one. */
  end?: (run: Player["run"], step: number) => void
}>

/** How the watchers write into the story. */
export type Pen = Readonly<{
  story: Story
  visit: () => Visit
  /** Tells something about the room that the hero is in. */
  tell: (step: number, text: string) => void
  /** And the same as a moment that is worth a look. */
  mark: (step: number, kind: string, worth: number, text: string) => void
}>

export const createPen = (): Pen => {
  const story: Story = {
    visits: [],
    moments: [],
    threats: new Map(),
    left: [],
  }
  const visit = () => {
    const now = story.visits.at(-1)
    if (!now) throw new Error("The hero isn't in any room yet")
    return now
  }
  /** Some things are only told once they are over, in another room. */
  const visitAt = (step: number) =>
    story.visits.findLast(({ from }) => from <= step) ?? visit()
  return {
    story,
    visit,
    tell: (step, text) => void visitAt(step).lines.push({ step, text }),
    mark(step, kind, worth, text) {
      const { template } = visitAt(step)
      story.moments.push({ step, kind, worth, text: `${text} (${template})` })
    },
  }
}
