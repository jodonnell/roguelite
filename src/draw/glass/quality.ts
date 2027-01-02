import { openStorage } from "@/src/session/storage"

/** How much light is worked out. */
export type Quality = "full" | "simple"

type Level = Readonly<{
  /** How much of its pixels the picture has, each way, and how many across at most. */
  pixels: number
  widest: number
  light: Quality
  /** Whether won rooms have a wave of light, and the light of their area. */
  hasWonLight: boolean
  /** How many of all the splinters fly that only adorn. */
  sparks: number
}>

/** From all there is down to the least. Only what nobody needs to play is left out. */
const LEVELS: readonly Level[] = [
  { pixels: 1, widest: Infinity, light: "full", hasWonLight: true, sparks: 1 },
  { pixels: 0.8, widest: 1440, light: "full", hasWonLight: false, sparks: 1 },
  {
    pixels: 0.8,
    widest: 1440,
    light: "simple",
    hasWonLight: false,
    sparks: 0.5,
  },
]
const LEAST = LEVELS.length - 1

const CHOICES = ["auto", "full", "simple"] as const
type Choice = (typeof CHOICES)[number]

/** How long a frame takes, at 60 of them in a second. */
const FRAME_MS = 1000 / 60
/** A frame is late if it takes so much longer than it should. */
const LATE = 1.26
/** Longer than this is no frame: the page was hidden, or began. */
const PAUSE_MS = 900
/** What is sent to the graphics card now and then never takes so long by itself. */
const BUSY_MS = 80
/**
 * So many frames are looked at together, or those of so long if they are slow, and this
 * part of them may be late.
 */
const FRAMES = 90
const LOOK_MS = 2000
const LEAST_FRAMES = 12
const MAY_BE_LATE = 1 / 3

/** To draw less has to make frames this much shorter, or it isn't worth it. */
const WORTH = 0.85
/** After so long without late frames, more is tried again. */
const GOOD_MS = 60_000
/** So soon after less didn't help, it isn't tried again, unless frames got longer still. */
const REST_MS = 20_000
/** Changes can be seen, so there is an end to them. */
const MOST_TRIES = 4

const KEY = "glass"

/**
 * Picks how much is drawn: less if that is chosen, or if frames are late and it helps.
 * It doesn't on a screen that never shows more than 30 or 40 frames in a second, however
 * fast the card is, nor if it is the rules that take so long.
 */
export const createQuality = (
  storage: Pick<Storage, "getItem" | "setItem">,
) => {
  const saved = CHOICES.find((choice) => choice === storage.getItem(KEY))
  let choice: Choice = saved ?? "auto"
  let level = 0
  /** What frames took before less was tried, and how much was drawn then. */
  let trying: Readonly<{ ms: number; level: number }> | null = null
  /** How long a frame takes at best, as far as is known. */
  let bestMs = FRAME_MS
  let tries = 0
  let goodMs = 0
  /** What frames took when less didn't help, and how long ago that was. */
  let failed = { ms: 0, ago: Infinity }
  let times: number[] = []
  let sum = 0
  let last = -Infinity
  let wasBusy = false

  /** Decides by the last frames: all but a few took no longer than this. */
  const look = (ms: number, lasted: number) => {
    if (trying) {
      if (ms < trying.ms * WORTH) trying = null
      else if (level < LEAST) level += 1
      else {
        // Something else sets the pace, so there is nothing to be won.
        level = trying.level
        trying = null
        bestMs = ms
        failed = { ms, ago: 0 }
      }
      return
    }
    failed.ago += lasted
    const isLate = ms > bestMs * LATE
    bestMs = Math.max(FRAME_MS, Math.min(bestMs, ms))
    goodMs = isLate ? 0 : goodMs + lasted
    const isNew = failed.ago >= REST_MS || ms > failed.ms * LATE
    if (isLate && isNew && level < LEAST && tries < MOST_TRIES) {
      tries += 1
      trying = { ms, level }
      level += 1
    } else if (goodMs >= GOOD_MS && level > 0 && tries < MOST_TRIES) {
      goodMs = 0
      level -= 1
    }
  }

  const now = (): Level => {
    if (choice === "auto") return LEVELS[level]
    return LEVELS[choice === "full" ? 0 : LEAST]
  }

  return {
    quality: (): Quality => now().light,
    hasWonLight: () => now().hasWonLight,
    sparks: () => now().sparks,
    /** How many pixels to draw for each of a window that is so wide, and has so many. */
    resolution(width: number, own: number): number {
      const { pixels, widest } = now()
      return Math.min(own * pixels, widest / width)
    },
    choice: () => choice,
    chooseNext() {
      choice = CHOICES[(CHOICES.indexOf(choice) + 1) % CHOICES.length]
      level = 0
      trying = null
      tries = 0
      goodMs = 0
      failed = { ms: 0, ago: Infinity }
      bestMs = FRAME_MS
      times = []
      sum = 0
      storage.setItem(KEY, choice)
    },
    /**
     * Called for each frame with the time in milliseconds. If it is busy with something
     * else than usual, it doesn't count.
     */
    frame(time: number, isBusy = false) {
      const took = time - last
      const isUsual = !wasBusy || took > BUSY_MS
      const isCounted = took <= PAUSE_MS && isUsual && choice === "auto"
      last = time
      wasBusy = isBusy
      if (!isCounted) return
      times.push(took)
      sum += took
      const isSlow = sum >= LOOK_MS && times.length >= LEAST_FRAMES
      if (times.length < FRAMES && !isSlow) return
      times.sort((a, b) => a - b)
      look(times[Math.ceil(times.length * (1 - MAY_BE_LATE)) - 1], sum)
      times = []
      sum = 0
    },
  }
}

/** The one for all that is drawn, as they are on the same screen. */
export const quality = createQuality(openStorage())
