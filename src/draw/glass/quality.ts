/** How much light is worked out. */
export type Quality = "full" | "simple"

const CHOICES = ["auto", "full", "simple"] as const
type Choice = (typeof CHOICES)[number]

/** How long a frame takes, at 60 of them in a second. */
const FRAME_MS = 1000 / 60
/** A frame is late if it takes so much longer than it should. */
const LATE = 1.26
/** Longer than this is no frame: the page was hidden, or began. */
const PAUSE_MS = 250
/** So many frames are looked at together, and so many of them may be late. */
const FRAMES = 90
const MOST_LATE = 30

/** Simple light has to make frames this much shorter, or it isn't worth it. */
const WORTH = 0.85
/** After so many good looks in a row (a minute), all of the light is tried again. */
const GOOD_LOOKS = 40
/** Changes can be seen, so there is an end to them. */
const MOST_TRIES = 4

const KEY = "glass"

/**
 * Picks how much light there is: simple if it is chosen, or if frames are late
 * and it helps. It doesn't on a screen that never shows more than 30 or 40
 * frames in a second, however fast the card is.
 */
export const createQuality = (
  storage: Pick<Storage, "getItem" | "setItem">,
) => {
  const saved = CHOICES.find((choice) => choice === storage.getItem(KEY))
  let choice: Choice = saved ?? "auto"
  let isSimple = false
  /** What frames took in all of the light, while it is seen if simple helps. */
  let fullMs = 0
  /** How long a frame takes at best, as far as is known. */
  let bestMs = FRAME_MS
  let tries = 0
  let goodLooks = 0
  let times: number[] = []
  let last = -Infinity

  const turnSimple = (ms: number) => {
    isSimple = true
    fullMs = ms
    tries += 1
  }
  const turnFull = () => {
    isSimple = false
    goodLooks = 0
  }

  /** Decides by the last frames: all but a few took no longer than this. */
  const look = (ms: number) => {
    if (fullMs > 0) {
      const helps = ms < fullMs * WORTH
      fullMs = 0
      if (helps) return
      // Something else sets the pace, so there is nothing to be won.
      bestMs = ms
      turnFull()
      return
    }
    const isLate = ms > bestMs * LATE
    bestMs = Math.max(FRAME_MS, Math.min(bestMs, ms))
    if (!isSimple) {
      if (isLate && tries < MOST_TRIES) turnSimple(ms)
      return
    }
    goodLooks = isLate ? 0 : goodLooks + 1
    if (goodLooks >= GOOD_LOOKS && tries < MOST_TRIES) turnFull()
  }

  return {
    quality: (): Quality => {
      if (choice !== "auto") return choice
      return isSimple ? "simple" : "full"
    },
    choice: () => choice,
    chooseNext() {
      choice = CHOICES[(CHOICES.indexOf(choice) + 1) % CHOICES.length]
      turnFull()
      fullMs = 0
      tries = 0
      bestMs = FRAME_MS
      times = []
      storage.setItem(KEY, choice)
    },
    /** Called for each frame with the time in milliseconds. */
    frame(now: number) {
      const took = now - last
      last = now
      if (took > PAUSE_MS || choice !== "auto") return
      times.push(took)
      if (times.length < FRAMES) return
      times.sort((a, b) => a - b)
      look(times[FRAMES - MOST_LATE - 1])
      times = []
    },
  }
}
