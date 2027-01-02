import {
  beats,
  breath,
  click,
  creak,
  flap,
  flick,
  gulp,
  knock,
  pop,
  squeak,
  thump,
} from "../materials"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const cough = (synth: Synth, pitch: number, after: number, loud: number) => {
  const shape = { after, attack: 0.01, length: 0.12 }
  noise(synth, { from: pitch * 6, to: pitch * 2.4, q: 0.9, loud, ...shape })
  tone(synth, { from: pitch * 1.6, to: pitch, loud: loud * 0.9, ...shape })
}

/** All that he draws in before a blow, and how he then only just keeps it in. */
const held = (synth: Synth, after: number, pitch: number, length = 0.2) => {
  const strain = { after, attack: 0.05, length, loud: 0.16 }
  squeak(synth, { from: pitch, to: pitch * 1.12, ...strain })
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  barge(synth) {
    // All of his leather goes back, groaning, and his foot scrapes the boards.
    gulp(synth, { from: 210, to: 420, loud: 0.3 })
    creak(synth, {
      from: 90,
      to: 250,
      after: 0.14,
      attack: 0.55,
      length: 0.2,
      loud: 0.46,
    })
    for (const [i, after] of [0.36, 0.6, 0.85].entries()) {
      const snort = { after, attack: 0.03, length: 0.09 }
      noise(synth, { from: 620 + i * 90, q: 1.2, loud: 0.4, ...snort })
      tone(synth, {
        type: "sawtooth",
        from: 130 + i * 16,
        to: 104 + i * 13,
        cutoff: 800,
        wobble: { rate: 34, depth: 20 },
        loud: 0.34,
        ...snort,
      })
    }
    held(synth, 0.92, 330)
  },
  puffs(synth) {
    // All out, and then three breaths in, each higher, until the leather sings.
    breath(synth, { from: 560, to: 260, attack: 0.04, length: 0.14, loud: 0.4 })
    for (const [i, after] of [0.2, 0.4, 0.6].entries()) {
      const into = { after, attack: 0.1, length: 0.07 }
      const from = 230 + i * 130
      breath(synth, { from, to: from * 1.9, loud: 0.62 + i * 0.08, ...into })
      creak(synth, {
        from: 130 + i * 50,
        to: 180 + i * 70,
        loud: 0.24,
        ...into,
      })
    }
    held(synth, 0.78, 470, 0.34)
  },
  chord(synth) {
    // He pulls himself up by the hat, twice, and hangs there.
    creak(synth, { from: 190, to: 110, attack: 0.05, loud: 0.34 })
    for (const [i, after] of [0.23, 0.45].entries()) {
      const up = { after, attack: 0.12, length: 0.08 }
      creak(synth, { from: 130 + i * 70, to: 250 + i * 110, loud: 0.38, ...up })
      breath(synth, { from: 260, to: 620 + i * 160, loud: 0.4, ...up })
    }
    held(synth, 0.66, 400)
  },
  flop(synth) {
    // Down, up a little, and down for good: each has less air to let go.
    gulp(synth, { from: 260, to: 620, loud: 0.3 })
    for (const [after, loud] of [
      [0.2, 0.46],
      [0.52, 0.52],
    ] as const) {
      const down = { after, attack: 0.08, length: 0.2 }
      creak(synth, { from: 250, to: 90, loud, ...down })
      noise(synth, {
        filter: "lowpass",
        from: 800,
        to: 220,
        loud: 0.42,
        ...down,
      })
    }
    held(synth, 0.78, 150, 0.16)
  },
  skylark(synth) {
    // He is squeezed, and doesn't like it.
    squeak(synth, {
      from: 165,
      to: 560,
      attack: 0.5,
      length: 0.24,
      loud: 0.36,
    })
    noise(synth, {
      filter: "lowpass",
      from: 300,
      to: 900,
      attack: 0.5,
      length: 0.24,
      loud: 0.22,
    })
  },
  pogo(synth) {
    // Tin on stone, once and twice, as he tries it out.
    for (const [i, after] of [0, 0.26, 0.52].entries()) {
      bar(synth, { pitch: 392 + i * 74, after, length: 0.16, loud: 0.3 })
      gulp(synth, {
        from: 130,
        to: 260 + i * 60,
        after: after + 0.05,
        attack: 0.06,
        length: 0.07,
        loud: 0.34,
      })
    }
    held(synth, 0.7, 300, 0.18)
  },
  rope(synth) {
    // He pays it out, hand over hand, and pulls it tight.
    for (const [i, after] of beats(5, 0.55, 1.3).entries()) {
      flap(synth, { pitch: 620 + i * 90, after, length: 0.08, loud: 0.4 })
      knock(synth, { pitch: 150 + i * 16, after: after + 0.04, loud: 0.26 })
    }
    creak(synth, {
      from: 150,
      to: 390,
      after: 0.5,
      attack: 0.2,
      length: 0.1,
      loud: 0.42,
    })
  },
  umbrella(synth) {
    // A catch, the ribs one after the other, and all of the cloth at once.
    click(synth, { pitch: 900, loud: 0.3 })
    for (const [i, after] of beats(6, 0.32, 0.8).entries()) {
      click(synth, { pitch: 620 + i * 110, after: after + 0.08, loud: 0.26 })
    }
    flap(synth, { pitch: 520, after: 0.42, length: 0.24, loud: 0.8 })
    pop(synth, { pitch: 130, after: 0.43, loud: 0.42 })
    creak(synth, {
      from: 210,
      to: 300,
      after: 0.56,
      attack: 0.12,
      length: 0.12,
      loud: 0.24,
    })
  },
}

/** What he does while they try out what they have thought of. */
const ANTICS: FoeVoice["antics"] = {
  // The last thing before each blow is always this, and his hat jumps with it.
  hics(synth) {
    gulp(synth, { from: 340, to: 1180, attack: 0.008, length: 0.06, loud: 0.6 })
    squeak(synth, {
      from: 620,
      to: 1300,
      attack: 0.01,
      length: 0.05,
      loud: 0.3,
    })
    bar(synth, { pitch: 740, after: 0.13, length: 0.1, loud: 0.2 })
  },
  // His belly against her tin.
  bumps(synth) {
    thump(synth, 78, 0.5, 0.12, 0.4)
    bar(synth, { pitch: vary(311, 0.08), length: 0.3, loud: 0.34 })
    cough(synth, vary(120, 0.1), 0.02, 0.3)
  },
  // Up behind the hero and over: the higher it sounds, the sooner it is there.
  whirls(synth) {
    noise(synth, {
      from: 240,
      to: 620,
      q: 1.4,
      attack: 0.2,
      length: 0.24,
      loud: 0.16,
    })
    noise(synth, {
      from: 380,
      to: 1700,
      q: 1.6,
      after: 0.46,
      attack: 0.44,
      length: 0.05,
      loud: 0.42,
    })
  },
  slaps(synth) {
    flick(synth, { pitch: 1300, loud: 0.5 })
    knock(synth, { pitch: 190, loud: 0.5, length: 0.1 })
    thump(synth, 82, 0.4, 0.1, 0.4)
  },
  tangled(synth) {
    // Around, and around, and around.
    for (const [i, after] of beats(6, 0.5, 1.6).entries()) {
      flap(synth, { pitch: 700 + i * 130, after, length: 0.07, loud: 0.34 })
    }
    squeak(synth, {
      from: 520,
      to: 230,
      after: 0.42,
      attack: 0.04,
      length: 0.26,
      loud: 0.3,
    })
  },
  pings(synth) {
    bar(synth, { pitch: vary(1046, 0.06), length: 0.14, loud: 0.12 })
    flap(synth, { pitch: 480, length: 0.05, loud: 0.14 })
  },
}

/** A fat old bellows: leather, boards and wind. */
export const huffkin: Partial<FoeVoice> = {
  windup: (synth, attack) => (WINDUPS[attack] ?? WINDUPS.barge)(synth),
  strike(synth, attack) {
    if (attack === "puffs") {
      ;[0, 0.22, 0.44].forEach((after, i) =>
        cough(synth, 105 - i * 6, after, 0.5),
      )
    } else if (attack === "skylark") {
      pop(synth, { pitch: 190, loud: 0.62 })
      noise(synth, {
        from: 500,
        to: 2100,
        attack: 0.03,
        length: 0.34,
        loud: 0.34,
      })
    } else if (attack === "flop") {
      // Up with a pop, and then only wind, until he is down.
      pop(synth, { pitch: 120, loud: 0.5 })
      noise(synth, { from: 900, to: 380, attack: 0.2, length: 0.4, loud: 0.26 })
    } else if (attack === "chord") cough(synth, 80, 0, 0.5)
    // Each turn of the rope is heard for itself, and so is all that falls on him.
    // He only holds on: both the rope and the rain are heard for themselves.
    else if (["rope", "tangle", "umbrella"].includes(attack)) {
      creak(synth, { from: 170, to: 130, length: 0.14, loud: 0.2 })
    } else {
      noise(synth, {
        filter: "lowpass",
        from: 600,
        to: 1100,
        attack: 0.05,
        hold: 0.2,
        length: 0.3,
        loud: 0.42,
      })
      for (const after of beats(6, 0.5)) {
        thump(later(synth, after), 74, 0.24, 0.07, 0.3)
      }
    }
  },
  rest(synth) {
    // He wheezes, out and in and out.
    for (const [after, from, to] of [
      [0.1, 760, 520],
      [0.5, 560, 800],
      [0.9, 720, 430],
    ] as const) {
      breath(synth, { from, to, after, attack: 0.12, length: 0.2, loud: 0.15 })
    }
  },
  antics: ANTICS,
  hit(synth) {
    noise(synth, {
      filter: "lowpass",
      from: vary(800, 0.1),
      length: 0.11,
      loud: 0.52,
    })
    squeak(synth, { from: 300, to: 240, length: 0.08, loud: 0.2 })
  },
  fell(synth) {
    // Four hiccups, each higher, and then all of the wind there ever was in him.
    for (let i = 0; i < 4; i += 1) {
      const hic = { after: 0.26 + i * 0.117, length: 0.05, loud: 0.24 }
      tone(synth, { from: 260 + i * 70, to: 470 + i * 110, ...hic })
    }
    const last = { after: 0.76, attack: 0.05, length: 0.62 }
    noise(synth, { from: 1100, to: 210, q: 1.2, loud: 0.34, ...last })
    tone(synth, {
      type: "sawtooth",
      from: 175,
      to: 49,
      cutoff: 600,
      wobble: { rate: 13, depth: 9 },
      loud: 0.17,
      ...last,
    })
    flap(synth, { pitch: 420, loud: 0.3, after: 1.42, length: 0.16 })
    thump(synth, 62, 0.4, 0.2, 1.4)
  },
}
