import type { FurnitureName } from "@/src/sim/furniture"
import { pitchOf as pitchOfNote } from "./scale"
import { bell, noise, type Synth, tone, vary } from "./synth"

/*
 * What is heard of hidden rooms. All of it is softer than any foe, so that nobody
 * takes it for a warning.
 */

type Sound = (synth: Synth, id: number) => void
type Sounds = Partial<Record<FurnitureName, Readonly<Record<string, Sound>>>>

/** Never quite the same twice, but still in tune. */
const pitchOf = (note: string) => vary(pitchOfNote(note), 0.006)

const STARS = ["A4", "C5", "D5", "E5", "G5", "A5", "C6"] as const

/** The way in takes the hero: air is drawn in, and a chord opens behind it. */
const goesIn: Sound = (synth) => {
  noise(synth, {
    from: 300,
    to: 2400,
    q: 1.2,
    attack: 0.4,
    length: 0.62,
    loud: 0.2,
  })
  for (const [i, note] of (["D4", "A4", "E5", "C6"] as const).entries()) {
    tone(synth, {
      from: pitchOf(note),
      after: 0.3 + i * 0.09,
      length: 1.3,
      loud: 0.1,
    })
  }
}

/** Wood on wood, some time from now. */
const knock = (synth: Synth, pitch: number, loud: number, after = 0) => {
  const from = vary(pitch, 0.04)
  tone(synth, {
    type: "triangle",
    from,
    to: from * 0.7,
    after,
    length: 0.09,
    loud,
  })
  noise(synth, { from: pitch * 5, after, length: 0.025, loud: loud * 0.4 })
}

/** In, and out again through a mustache. */
const snore = (synth: Synth) => {
  const nose = { type: "sawtooth", cutoff: 420, attack: 0.25 } as const
  const wobble = { rate: 24, depth: 20 }
  tone(synth, { ...nose, from: 74, to: 104, wobble, length: 0.7, loud: 0.16 })
  noise(synth, {
    from: 1500,
    to: 700,
    q: 2,
    after: 1.1,
    attack: 0.2,
    length: 0.6,
    loud: 0.06,
  })
}

/** Hinges that haven't been used for a while. */
const creak = (synth: Synth) => {
  const hinge = { type: "sawtooth", cutoff: 1300, attack: 0.06 } as const
  const wobble = { rate: 19, depth: 26 }
  tone(synth, { ...hinge, from: 210, to: 390, wobble, length: 0.5, loud: 0.08 })
}

/** Something that has taken a family years. It is no fanfare: it only falls into place. */
const solved = (synth: Synth) => {
  for (const [i, note] of (
    ["D4", "A4", "D5", "F5", "C6", "D6"] as const
  ).entries()) {
    bell(synth, {
      pitch: pitchOf(note),
      after: i * 0.13,
      length: 2.2,
      loud: 0.15,
    })
  }
}

const sounds: Sounds = {
  coldHearth: {
    takes: goesIn,
    draws(synth) {
      noise(synth, {
        from: 180,
        to: 620,
        q: 2.4,
        attack: 0.3,
        length: 0.8,
        loud: 0.2,
      })
      tone(synth, { from: 110, to: 165, attack: 0.3, length: 0.8, loud: 0.1 })
    },
  },
  deepBasin: {
    takes: goesIn,
    splashes(synth) {
      noise(synth, { from: 900, to: 260, q: 0.7, length: 0.3, loud: 0.2 })
      tone(synth, { from: 240, to: 520, after: 0.08, length: 0.16, loud: 0.12 })
    },
  },
  oldCarp: {
    // Each coin goes down with a bubble.
    keeps(synth) {
      tone(synth, { from: vary(330, 0.12), to: 700, length: 0.09, loud: 0.1 })
      bell(synth, { pitch: vary(1500, 0.03), length: 0.25, loud: 0.05 })
    },
    full(synth) {
      bell(synth, { pitch: pitchOf("D5"), length: 0.9, loud: 0.12 })
      tone(synth, { from: 160, to: 90, length: 0.25, loud: 0.2 })
    },
    counts(synth) {
      for (const i of [0, 1, 2, 3, 4]) {
        const after = i * 0.13
        noise(synth, { from: 2400, q: 2, after, length: 0.03, loud: 0.12 })
      }
    },
    pays(synth) {
      for (const [i, note] of (["D5", "A5", "D6"] as const).entries()) {
        bell(synth, {
          pitch: pitchOf(note),
          after: i * 0.07,
          length: 1,
          loud: 0.13,
        })
      }
    },
  },
  crookedPicture: {
    takes: goesIn,
    slips(synth) {
      noise(synth, { from: 700, to: 2400, q: 1.6, length: 0.3, loud: 0.16 })
      knock(synth, 210, 0.3, 0.26)
      knock(synth, 170, 0.16, 0.44)
    },
    swings: (synth) => knock(synth, 230, 0.2),
  },
  eyePortrait: {
    // Straight through, and somebody far off has an opinion about it.
    pokes(synth) {
      noise(synth, { from: 1800, to: 500, q: 0.8, length: 0.1, loud: 0.22 })
      const cry = { type: "sawtooth", cutoff: 900, attack: 0.02 } as const
      tone(synth, {
        ...cry,
        from: 330,
        to: 560,
        after: 0.16,
        length: 0.16,
        loud: 0.1,
      })
      tone(synth, {
        ...cry,
        from: 540,
        to: 210,
        after: 0.32,
        length: 0.4,
        loud: 0.1,
      })
    },
    nobody(synth) {
      noise(synth, { from: 1800, to: 500, q: 0.8, length: 0.1, loud: 0.2 })
      bell(synth, { pitch: 1400, after: 0.14, length: 0.3, loud: 0.07 })
    },
  },
  warmBed: {
    takes: goesIn,
    creaks(synth) {
      tone(synth, {
        type: "triangle",
        from: 260,
        to: 330,
        length: 0.12,
        loud: 0.12,
      })
      tone(synth, {
        type: "triangle",
        from: 350,
        to: 290,
        after: 0.1,
        length: 0.14,
        loud: 0.1,
      })
    },
  },
  soundSleeper: {
    listens(synth) {
      // The snore breaks off in the middle.
      const nose = {
        type: "sawtooth",
        cutoff: 520,
        wobble: { rate: 26, depth: 24 },
      } as const
      tone(synth, {
        ...nose,
        from: 86,
        to: 128,
        attack: 0.1,
        length: 0.4,
        loud: 0.3,
      })
      tone(synth, { from: 380, to: 520, after: 0.62, length: 0.2, loud: 0.1 })
    },
    snores: (synth) => snore(synth),
    wakes: (synth) => solved(synth),
    turns(synth) {
      noise(synth, {
        from: 260,
        to: 1300,
        q: 0.7,
        attack: 0.25,
        length: 0.7,
        loud: 0.3,
      })
      tone(synth, {
        type: "sawtooth",
        cutoff: 480,
        from: 150,
        to: 82,
        attack: 0.05,
        length: 0.7,
        loud: 0.24,
      })
    },
  },
  nightstand: {
    puts(synth) {
      knock(synth, 360, 0.2)
      bell(synth, { pitch: pitchOf("E5"), after: 0.05, length: 1, loud: 0.11 })
    },
    drops(synth) {
      for (const [i, note] of (["A5", "E5", "C6"] as const).entries()) {
        tone(synth, {
          from: pitchOf(note) * 0.8,
          to: pitchOf(note),
          after: i * 0.12,
          length: 0.3,
          loud: 0.11,
        })
      }
    },
  },
  looseSlab: {
    takes: goesIn,
    wobbles(synth) {
      knock(synth, 120, 0.42)
      knock(synth, 160, 0.24, 0.12)
      knock(synth, 150, 0.12, 0.22)
      tone(synth, { from: 90, to: 60, after: 0.05, length: 0.6, loud: 0.12 })
    },
  },
  honestBox: {
    opens(synth) {
      tone(synth, {
        type: "triangle",
        from: 190,
        to: 300,
        attack: 0.05,
        length: 0.3,
        loud: 0.14,
      })
      bell(synth, { pitch: pitchOf("D5"), after: 0.2, length: 0.9, loud: 0.1 })
    },
    keeps(synth) {
      knock(synth, 150, 0.36)
      bell(synth, { pitch: pitchOf("A5"), after: 0.1, length: 0.8, loud: 0.1 })
    },
    sighs(synth) {
      noise(synth, {
        from: 900,
        to: 300,
        q: 1,
        attack: 0.1,
        length: 0.5,
        loud: 0.12,
      })
      knock(synth, 150, 0.24, 0.4)
    },
  },
  stoppedClock: {
    takes: goesIn,
    ticks(synth) {
      knock(synth, 760, 0.24)
      knock(synth, 560, 0.2, 0.12)
      bell(synth, { pitch: pitchOf("G4"), after: 0.12, length: 0.8, loud: 0.1 })
    },
    rattles(synth) {
      for (const i of [0, 1, 2]) knock(synth, vary(640, 0.2), 0.14, i * 0.06)
    },
    strikes(synth) {
      // The bell of an hour that isn't there
      bell(synth, {
        pitch: pitchOf("D4"),
        length: 2.4,
        loud: 0.24,
        bent: 0.012,
      })
      bell(synth, {
        pitch: pitchOf("Ab4"),
        after: 0.02,
        length: 1.8,
        loud: 0.1,
      })
    },
  },
  lastingHour: {
    ticks(synth) {
      knock(synth, 900, 0.12)
      knock(synth, 640, 0.09, 0.09)
    },
    over(synth) {
      bell(synth, { pitch: pitchOf("D4"), length: 1.8, loud: 0.2 })
      noise(synth, {
        from: 400,
        to: 2600,
        attack: 0.3,
        length: 0.5,
        loud: 0.16,
      })
    },
  },
  mouseDoor: {
    takes: goesIn,
    grows(synth) {
      // It is you who gets smaller, and so all else gets lower.
      tone(synth, { from: 1500, to: 300, attack: 0.1, length: 1.1, loud: 0.08 })
      tone(synth, { from: 2250, to: 450, attack: 0.1, length: 1.1, loud: 0.05 })
    },
  },
  modelCastle: {
    shakes(synth) {
      knock(synth, 300, 0.3)
      for (const i of [0, 1, 2, 3]) {
        bell(synth, {
          pitch: vary(2400, 0.2),
          after: 0.1 + i * 0.05,
          length: 0.16,
          loud: 0.05,
        })
      }
    },
    rattles(synth) {
      for (const i of [0, 1, 2]) knock(synth, vary(520, 0.2), 0.16, i * 0.05)
    },
    sends: goesIn,
  },
  toy: {
    goes(synth) {
      tone(synth, { from: 420, to: 1500, length: 0.4, loud: 0.12 })
      bell(synth, { pitch: pitchOf("A5"), after: 0.6, length: 0.7, loud: 0.09 })
      knock(synth, 420, 0.2, 0.6)
    },
  },
  greatButton: {
    rings(synth) {
      tone(synth, {
        type: "triangle",
        from: 98,
        to: 82,
        length: 0.9,
        loud: 0.3,
      })
      knock(synth, 180, 0.3)
    },
  },
  greatCoin: {
    gives(synth) {
      bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.26 })
    },
  },
  greatCake: {
    gives(synth) {
      noise(synth, { from: 700, to: 260, q: 0.6, length: 0.2, loud: 0.26 })
      tone(synth, { from: 200, to: 120, length: 0.16, loud: 0.2 })
    },
  },
  greatDoor: {
    takes: goesIn,
    opens: (synth) => creak(synth),
    solved: (synth) => solved(synth),
  },
  osbertsDoor: { opens: (synth) => creak(synth) },
  osbert: {
    // "Oh!", from somebody who hasn't said anything for forty-one years
    greets(synth) {
      const voice = { type: "sawtooth", cutoff: 760, attack: 0.04 } as const
      tone(synth, { ...voice, from: 170, to: 330, length: 0.24, loud: 0.14 })
      tone(synth, {
        ...voice,
        from: 340,
        to: 210,
        after: 0.26,
        length: 0.4,
        loud: 0.14,
      })
    },
  },
  knockingWall: {
    takes: goesIn,
    knocks(synth) {
      knock(synth, 190, 0.34)
      knock(synth, 96, 0.3, 0.012)
    },
    struck: (synth) => knock(synth, 170, 0.26),
    answers: (synth) => solved(synth),
  },
  gift: {
    found(synth) {
      for (const [i, note] of (["A4", "D5", "E5", "A5"] as const).entries()) {
        bell(synth, {
          pitch: pitchOf(note),
          after: i * 0.1,
          length: 1.2,
          loud: 0.12,
        })
      }
    },
  },
  sleepingStar: {
    wakes(synth, id) {
      const from = pitchOf(STARS[id % STARS.length])
      bell(synth, { pitch: from, length: 1.1, loud: 0.14 })
      tone(synth, { from: from * 2, after: 0.05, length: 0.3, loud: 0.05 })
    },
    dozes(synth) {
      tone(synth, { from: 520, to: 300, attack: 0.05, length: 0.5, loud: 0.07 })
    },
    all(synth) {
      for (const [i, note] of STARS.entries()) {
        bell(synth, {
          pitch: pitchOf(note),
          after: i * 0.08,
          length: 1.6,
          loud: 0.12,
        })
      }
      noise(synth, {
        from: 5200,
        q: 0.5,
        after: 0.5,
        length: vary(0.9, 0.1),
        loud: 0.05,
      })
    },
  },
}

/** Plays what a piece of a hidden room does, or tells that it has no voice for it. */
export const playHidden = (
  synth: Synth,
  piece: FurnitureName,
  what: string,
  id: number,
): boolean => {
  const sound = sounds[piece]?.[what]
  sound?.(synth, id)
  return sound !== undefined
}

/** The one who comes along draws breath, and lets it out again. */
export const playFriend = (synth: Synth, what: "inhales" | "yawns") => {
  const voice = { type: "sawtooth", cutoff: 640 } as const
  const wobble = { rate: 5, depth: 9 }
  if (what === "inhales") {
    noise(synth, {
      from: 500,
      to: 1500,
      q: 1.4,
      attack: 0.5,
      length: 0.4,
      loud: 0.12,
    })
    tone(synth, {
      ...voice,
      from: 180,
      to: 300,
      wobble,
      attack: 0.4,
      length: 0.4,
      loud: 0.08,
    })
    return
  }
  tone(synth, {
    ...voice,
    from: 330,
    to: 120,
    wobble,
    attack: 0.08,
    length: 1.1,
    loud: 0.15,
  })
  noise(synth, {
    from: 1200,
    to: 320,
    q: 0.8,
    attack: 0.1,
    length: 0.9,
    loud: 0.1,
  })
}
