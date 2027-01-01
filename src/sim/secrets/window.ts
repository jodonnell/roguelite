import { SECRET_NAMES, type SecretName } from "./names"

/*
 * The great window. When the first ringers had to leave, they left by a window, and each of
 * them took a pane along and hid it. Every secret keeps the two panes of one chapter
 * of that story. They are handed down, and fill the window over many runs.
 */

/** How many panes of each chapter were found. */
export type Panes = Readonly<Partial<Record<SecretName, number>>>

type Chapter = Readonly<{
  title: string
  /** What each of its two panes says. */
  lines: readonly [string, string]
}>

/** The story, from its beginning. */
export const CHAPTERS: Readonly<Record<SecretName, Chapter>> = {
  thinWall: {
    title: "The Window",
    lines: [
      "First there was a window, with nothing around it.",
      "It rained in on both sides, so they built a house.",
    ],
  },
  sealedDoor: {
    title: "The Door",
    lines: [
      "Old Osbert made a door, and forgot which side he was on.",
      "He is said to be very happy there.",
    ],
  },
  roomBehind: {
    title: "The Rooms",
    lines: [
      "Whoever joined them brought a room along.",
      "Nobody asked where it should go. The rooms did.",
    ],
  },
  inTurn: {
    title: "The Quarrel",
    lines: [
      "Each room wanted to be the one next to the kitchen.",
      "So they took turns, at night, when they thought nobody was awake.",
    ],
  },
  tellingWindow: {
    title: "The Painter",
    lines: [
      "Perpetua painted every room, so that it could be found again.",
      "When the paint was dry, it was a picture of somewhere else.",
    ],
  },
  strayKey: {
    title: "The Keys",
    lines: [
      "The caretaker had a key for every door, and a hole in his pocket.",
      "That is why the doors are open. Some are still cross about it.",
    ],
  },
  foesBell: {
    title: "The Bell",
    lines: [
      "They hung up a bell, and rang it to make the rooms stand still.",
      "It liked being listened to. That was the trouble.",
    ],
  },
  shyShutters: {
    title: "The Guests",
    lines: [
      "The bell rang for others, and they came, and did as it said.",
      "They aren't bad. They never had a grandmother.",
    ],
  },
  sleepyDrum: {
    title: "The Last Evening",
    lines: [
      "On the last evening they danced, so as not to hear it over their feet.",
      "They heard it over their feet.",
    ],
  },
  pinwheels: {
    title: "The Wind",
    lines: [
      "The doors took the side of the bell, so they left by the window.",
      "The smallest went first. The soup went last.",
    ],
  },
  politeKnight: {
    title: "The Promise",
    lines: [
      "Each took one pane along, to hide where they had been happy.",
      "It took all night. There had been a lot of that.",
    ],
  },
  mothShelf: {
    title: "The Way Back",
    lines: [
      "Once somebody puts it together, they can all come in again.",
      "They are bringing the soup.",
    ],
  },
}

export const PANES_EACH = 2
export const ALL_PANES = SECRET_NAMES.length * PANES_EACH

export const countPanes = (panes: Panes): number =>
  SECRET_NAMES.reduce((sum, name) => sum + (panes[name] ?? 0), 0)

export const isWhole = (panes: Panes): boolean =>
  countPanes(panes) === ALL_PANES
