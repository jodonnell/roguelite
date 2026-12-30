/** How much light is worked out. */
export type Quality = "full" | "simple"

const CHOICES = ["auto", "full", "simple"] as const
type Choice = (typeof CHOICES)[number]

/** A frame is late after this, at 60 of them in a second. */
const LATE_MS = 21
/** Longer than this is no frame: the page was hidden, or began. */
const PAUSE_MS = 250
/** So many frames are looked at together, and so many of them may be late. */
const FRAMES = 90
const MOST_LATE = 30

const KEY = "glass"

/** Picks how much light there is: simple if it is chosen, or if frames are late. */
export const createQuality = (
  storage: Pick<Storage, "getItem" | "setItem">,
) => {
  const saved = CHOICES.find((choice) => choice === storage.getItem(KEY))
  let choice: Choice = saved ?? "auto"
  let isSlow = false
  let frames = 0
  let late = 0
  let last = -Infinity

  return {
    quality: (): Quality => {
      if (choice !== "auto") return choice
      return isSlow ? "simple" : "full"
    },
    choice: () => choice,
    chooseNext() {
      choice = CHOICES[(CHOICES.indexOf(choice) + 1) % CHOICES.length]
      isSlow = false
      frames = 0
      late = 0
      storage.setItem(KEY, choice)
    },
    /** Called for each frame with the time in milliseconds. */
    frame(now: number) {
      const took = now - last
      last = now
      if (took > PAUSE_MS) return
      frames += 1
      if (took > LATE_MS) late += 1
      if (frames < FRAMES) return
      if (late > MOST_LATE) isSlow = true
      frames = 0
      late = 0
    },
  }
}
