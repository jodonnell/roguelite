import { clamp } from "@/src/sim/between"
import { type FoeName, foes } from "@/src/sim/foes"
import { madeOf, type Matter } from "@/src/sim/foes/madeOf"
import { tinkle } from "./glass"
import { beats, boing, flap, flick, gulp, knock } from "./materials"
import { bar, bell, noise, softer, type Synth, tone, vary } from "./synth"

/*
 * What a blow sounds like: what the foe is made of says which sound it is, and its heft,
 * from 0 to 1, how deep, how long and how loud. A light one has hardly any weight, so
 * that a heavy one has some.
 */
type Body = (synth: Synth, heft: number) => void

const BODIES: Readonly<Record<Matter, Body>> = {
  /** It gives a short ring. */
  bell(synth, heft) {
    const length = 0.24 + heft * 0.4
    bell(synth, { pitch: vary(587, 0.03), length, loud: 0.3, bent: 0.008 })
  },
  /** Dust is beaten out of a cushion. */
  cloth(synth, heft) {
    const puff = { attack: 0.012, length: 0.1 + heft * 0.08 }
    const soft = { filter: "lowpass", from: 620, to: 170 } as const
    noise(synth, { ...soft, ...puff, loud: 1.5 })
    flap(synth, { pitch: 460, after: 0.06, loud: 0.17 })
  },
  /** One bites into it. */
  crust(synth, heft) {
    for (const after of beats(4 + Math.round(heft * 4), 0.15 + heft * 0.1)) {
      const crunch = { from: vary(900, 0.3), q: 2, attack: 0.001 }
      noise(synth, { ...crunch, after, length: 0.022, loud: 0.5 })
    }
  },
  /** Nothing is there but air, and it minds. */
  ghost(synth, heft) {
    const air = { attack: 0.03, length: 0.15 + heft * 0.12 }
    noise(synth, { from: 800, to: 2300, q: 3.5, ...air, loud: 0.42 })
    const wobble = { rate: 11, depth: 22 }
    tone(synth, { from: 622, to: 466, wobble, ...air, loud: 0.13 })
  },
  /** A crack, and what comes loose. */
  glass(synth, heft) {
    const crack = { attack: 0.001, length: 0.03 }
    noise(synth, { from: vary(2300, 0.1), q: 1.1, ...crack, loud: 0.34 })
    tinkle(synth, 2 + Math.round(heft * 4), 0.1)
  },
  /** Fired clay, with something in it that slops. */
  ink(synth, heft) {
    const clay = { pitch: vary(740, 0.05), length: 0.11, bent: 0.07 }
    bell(synth, { ...clay, loud: 0.3 })
    const slop = { after: 0.05, length: 0.08 + heft * 0.07, loud: 0.26 }
    gulp(synth, { from: 250, to: 470, ...slop })
  },
  /** Two plates that are not in tune: a clang, and no note. */
  metal(synth, heft) {
    const length = 0.18 + heft * 0.34
    bar(synth, { pitch: vary(452, 0.03), length, loud: 0.22 })
    bar(synth, { pitch: vary(631, 0.03), length: length * 0.7, loud: 0.17 })
    noise(synth, { from: 2500, q: 1.5, length: 0.016, loud: 0.3 })
  },
  /** A slap with a book, and its pages. */
  paper(synth, heft) {
    const slap = { attack: 0.001, length: 0.05 + heft * 0.04, q: 0.7 }
    noise(synth, { from: vary(1900, 0.1), to: 1000, ...slap, loud: 0.42 })
    for (const after of beats(2 + Math.round(heft * 2), 0.11)) {
      flick(synth, { pitch: 2500, after: after + 0.045, loud: 0.2 })
    }
  },
  /** A carpet on a line: it cracks like a sail, and there is nothing in it. */
  rag(synth, heft) {
    const length = 0.07 + heft * 0.06
    flap(synth, { pitch: 1150, length, loud: 0.85 })
    flap(synth, { pitch: 620, after: 0.07 + heft * 0.02, length, loud: 0.5 })
  },
  /** It gives way with a smack, and comes back. */
  rubber(synth, heft) {
    const smack = { filter: "lowpass", from: 1300, to: 420 } as const
    noise(synth, { ...smack, attack: 0.001, length: 0.05, loud: 0.7 })
    const back = { after: 0.03, length: 0.12 + heft * 0.12, loud: 0.3 }
    boing(synth, { from: 190, to: 130, rate: 23, ...back })
  },
  /** A spoon on a breakfast egg: a dry, small crack, and bits of it. */
  shell(synth, heft) {
    knock(synth, { pitch: 760, loud: 0.34, length: 0.035 })
    for (const after of beats(3 + Math.round(heft * 3), 0.09)) {
      const bit = { from: vary(3100, 0.2), q: 2.4, attack: 0.001 }
      noise(synth, { ...bit, after: after + 0.012, length: 0.014, loud: 0.5 })
    }
  },
  /** It grinds, and crumbs fall. */
  stone(synth, heft) {
    const grind = { attack: 0.002, length: 0.11 + heft * 0.1 }
    const low = { filter: "lowpass", from: 1500, to: 300 } as const
    noise(synth, { ...low, ...grind, loud: 0.7 })
    for (const after of beats(2 + Math.round(heft * 3), 0.14)) {
      const crumb = { from: vary(1700, 0.25), q: 4, length: 0.025 }
      noise(synth, { ...crumb, after: after + 0.04, loud: 0.42 })
    }
  },
  /** It gives way, and comes off again. */
  wax(synth, heft) {
    const length = 0.07 + heft * 0.06
    gulp(synth, { from: 420, to: 165, length, loud: 0.5 })
    const off = { after: 0.07 + heft * 0.03, length: 0.05, loud: 0.3 }
    gulp(synth, { from: 260, to: 620, ...off })
  },
  /** Two boards. */
  wood(synth, heft) {
    knock(synth, { pitch: 410, loud: 0.5, length: 0.05 })
    const second = { after: 0.03, length: 0.05 + heft * 0.05 }
    knock(synth, { pitch: 275, loud: 0.4, ...second })
  },
}

/** A foe this wide is neither high nor low. */
const MIDDLING_WIDTH = 80

/** The larger a foe, the lower is all that is heard of its body. */
export const sized = (synth: Synth, foe: FoeName): Synth => {
  const high = clamp(Math.sqrt(MIDDLING_WIDTH / foes[foe].width), 0.72, 1.3)
  return { ...synth, tune: (synth.tune ?? 1) * high }
}

/** Those that are far louder or softer than others by themselves, as measured. */
const EVENED: Partial<Record<Matter, number>> = {
  bell: 0.68,
  crust: 1.35,
  ink: 1.1,
  metal: 0.68,
  rag: 0.52,
  rubber: 1.6,
  shell: 0.78,
  wax: 0.7,
  wood: 0.9,
}

/** So loud is the lightest blow of all, next to the heaviest. */
const LIGHTEST = 0.5

/** A blow on this foe, without what its own voice and the weapon add to it. */
export const strikeBody = (synth: Synth, foe: FoeName, heft: number) => {
  const matter = madeOf(foe)
  const loud = LIGHTEST + (1 - LIGHTEST) * heft
  const own = softer(sized(synth, foe), loud * (EVENED[matter] ?? 1))
  BODIES[matter](own, heft)
  // What is felt more than it is heard: it is under all of them, but only with a weight.
  const from = vary(230 - heft * 90, 0.08)
  const low = { attack: 0.003, length: 0.07 + heft * 0.15 }
  tone(synth, { from, to: from * 0.38, ...low, loud: 0.1 + heft * 0.56 })
}

/** What does little sounds as if it went through a cushion. */
const STIFLED_ABOVE = 420
const DULL_HEFT = 0.3
const DULL_LOUD = 0.75

export const strikeDull = (synth: Synth, foe: FoeName) => {
  const cushion = synth.context.createBiquadFilter()
  cushion.type = "lowpass"
  cushion.frequency.value = STIFLED_ABOVE
  cushion.connect(synth.out)
  const through = { ...synth, out: cushion }
  strikeBody(softer(through, DULL_LOUD), foe, DULL_HEFT)
  tone(through, { from: 185, to: 120, length: 0.07, loud: 0.3 })
}
