import { ACROSS_STEPS } from "@/src/sim/foes/moonbob"
import { SWELLS, swellingOf } from "@/src/sim/champions/moonbob"
import type { FoeGlass } from "../foes/figure"
import { DARK, FULL, moonbob as plain } from "../foes/moonbob"
import { easeIn, easeOut, overshoot } from "../pose"
import { dress, gem, gilded, GOLD, PEARL } from "./dress"

const SILVER = "#c8d4f4"
const RAYS = 9
/** It has them along its back, from its jaw to the tip over its brow. */
const FROM = 2.3
const TO = Math.PI * 2 - 1.3

/** So long her mouth stays open after that. */
const PUFFS_STEPS = 16

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** An old moon of silver, with rays all down its back, and a diadem that slips. */
export const moonbob = dress("moonbob", {
  crown: "cap",
  colors: {
    "#ffe08a": SILVER,
    "#fff0a8": "#e4ecff",
    "#ffc45e": "#a8b8f4",
    "#fffbd8": "#fdfaff",
    "#b04a7a": "#5a4ab0",
    "#e0c0a8": "#a8a8d0",
    "#dd9a5a": "#8a90cc",
    "#ffa86a": "#c0a0f0",
    "#a8506a": "#4a3a9a",
  },
  parts: {
    rays: {
      on: "moon",
      isBehind: true,
      glass: Array.from({ length: RAYS }, (_, i) => {
        const way = FROM + (i / (RAYS - 1)) * (TO - FROM)
        const at = (far: number, aside: number) => [
          Math.cos(way + aside) * far,
          Math.sin(way + aside) * far,
        ]
        return {
          points: [
            ...at(68, -0.17),
            ...at(i % 2 ? 96 : 112, 0),
            ...at(68, 0.17),
          ],
          colors: [i % 2 ? SILVER : GOLD],
          isSharp: true,
          light: 1.2,
          outer: 4.5,
          painted: i % 2 ? { deep: "#4a3a9a", high: "#fdf6e0" } : gilded(),
        }
      }),
    },
    // Instead of its nightcap.
    cap: {
      on: "moon",
      at: [4, -50],
      late: 0.15,
      glass: [
        {
          points: [
            -36, 6, -30, -10, -14, -8, -2, -28, 10, -9, 26, -10, 34, 6, 0, -2,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.2,
          outer: 4,
          painted: gilded(),
        },
        gem(-1, -11, 5.5, "#5ad8d0"),
        gem(-29, -11, 4, PEARL),
        gem(26, -11, 4, PEARL),
      ],
    },
    // And instead of its end, two pearls on a hook.
    tail: {
      on: "cap",
      at: [32, 4],
      late: 0.5,
      hangs: true,
      glass: [gem(0, 8, 6, PEARL)],
    },
    bobble: {
      on: "tail",
      at: [0, 15],
      late: 0.7,
      hangs: true,
      glass: [gem(0, 5, 4.5, "#5ad8d0")],
    },
  },
  poses: {
    idle: { pose: { rays: { wide: -0.14, tall: -0.14 } } },
    // She lifts her diadem, and looks down at who is still up.
    "idle hail": {
      pose: {
        ...DARK,
        bob: { wide: 0.02, tall: -0.03 },
        moon: { turn: 0.26 },
        jaw: { turn: 0.2 },
        cap: { y: -24, turn: -0.28 },
        rays: { wide: 0.06, tall: 0.06, turn: -0.2 },
      },
      steps: 14,
      ease: overshoot,
    },
    "windup trick": { pose: { rays: {} } },
    // What she wears is blown back by the wind.
    strike: {
      pose: {
        rays: { turn: -0.16 },
        cap: { y: 3, turn: -0.2 },
        tail: { turn: 1.1 },
        bobble: { turn: 0.5 },
      },
    },
    // At the far end she takes a mouthful of stars. Her cheek is as large as her face.
    "strike swells": {
      pose: {
        ...FULL,
        bob: { wide: 0.2, tall: 0.1, y: -4 },
        beam: { wide: 0.16, tall: 0.16 },
        moon: { turn: -0.5 },
        jaw: { turn: 0.14, y: 4 },
        cheek: { x: 18, y: 14, wide: 1.1, tall: 1.05 },
        rays: { wide: 0.05, tall: 0.05, turn: -0.25 },
        cap: { y: -2, turn: -0.12 },
      },
      steps: SWELLS.tells - 2,
      ease: easeIn,
    },
    // The last sign: her head goes back with a jerk, and every ray of hers stands on end.
    "strike signs": {
      pose: {
        ...FULL,
        bob: { wide: 0.12, tall: 0.24, x: -12, y: -8 },
        beam: { wide: 0.24, tall: 0.24 },
        moon: { turn: -0.85 },
        jaw: { turn: 0.1, y: 2 },
        cheek: { x: 16, y: 14, wide: 1.5, tall: 1.4 },
        rays: { wide: 0.17, tall: 0.17, turn: 0.1 },
        cap: { y: -14, turn: -0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    "strike puffs": {
      pose: {
        ...FULL,
        bob: { wide: 0.24, tall: 0.02, x: 12 },
        moon: { turn: 0.34 },
        jaw: { turn: 0.85, x: 3, y: -8 },
        gullet: { x: 12, turn: 0.2, tall: 0.3 },
        rays: { wide: -0.16, tall: -0.16, turn: -0.3 },
        cap: { y: 6, x: 8, turn: 0.35 },
      },
      steps: 3,
      ease: easeOut,
    },
    // She has sunk together, her rays too, and the diadem is down to her eyes.
    rest: {
      pose: {
        cap: { turn: 0.42, y: 13, x: 15 },
        rays: { wide: -0.24, tall: -0.24, turn: 0.2 },
      },
    },
  },
  acts(foe) {
    const swells = swellingOf(foe)
    if (swells > 0) return swells < SWELLS.tells ? "swells" : "signs"
    const since = foe.moodSteps - ACROSS_STEPS
    const isPuffing = foe.mood === "strike" && since >= 0 && since < PUFFS_STEPS
    return isPuffing ? "puffs" : foe.attack
  },
  stirs(scene): Pose {
    const { foe, time } = scene
    const posed = plain.stirs?.(scene) ?? {}
    const swells = swellingOf(foe)
    const slow = Math.sin(time * 0.045)
    if (swells === 0)
      return {
        ...posed,
        rays: { turn: slow * 0.05, wide: slow * 0.02, tall: slow * 0.02 },
      }
    // All that she has in there wants out.
    const held = swells / SWELLS.puffs
    const shiver = Math.sin(swells * 1.9) * held
    return {
      ...posed,
      bob: { x: shiver * 1.6, y: shiver * 0.8 },
      cheek: { wide: shiver * 0.1, tall: -shiver * 0.1 },
      rays: { turn: shiver * 0.03 },
      tail: { turn: shiver * 0.2 },
    }
  },
  glow: { color: "#8a5ae8", floor: "#d8d0ff" },
  splinters: [SILVER, "#ffe9a0", "#8a48c8", GOLD, "#fdf6e0"],
})
