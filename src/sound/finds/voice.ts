import type { Synth } from "../synth"

/** What a find sounds like. What is missing here is silent, but for `acts`. */
export type FindVoice = Readonly<{
  /** It was taken from its card, besides what is heard of any. */
  gained?: (synth: Synth) => void
  /** It says that it does something. `count` is what it counts by then. */
  acts?: (synth: Synth, state: Readonly<{ count: number }>) => void
  /** It has put something into the room, such as steam or an egg. */
  comes?: (synth: Synth) => void
  /** What it has put there begins to reach out only now. */
  opens?: (synth: Synth) => void
  /** It counts something, and is at this now. */
  counts?: (
    synth: Synth,
    state: Readonly<{ count: number; isMore: boolean }>,
  ) => void
}>
