import { type OomphLevel, oomph } from "@/src/session/oomph"

/** How much there is of each, for a blow of the weight 1. */
type Amounts = Readonly<{
  /** How flat a foe is pressed at contact, and how long it gets as it flies. */
  press: number
  /** How far the picture is shoved the way that the blow goes, in pixels. */
  kick: number
  /** How far the panes of the wall light up around a large blow, and how brightly. */
  wave: number
  waveLight: number
  /** How much longer and brighter the light of a blade is at the end of its way. */
  blaze: number
  /** How hard lamps and chains swing. */
  sway: number
  /** How many crumbs come off the floor. */
  dust: number
  /** How far the body of an open lord rings, as a part of how wide it is. */
  gong: number
}>

const AMOUNTS: Readonly<Record<OomphLevel, Amounts | null>> = {
  0: null,
  1: {
    press: 0.16,
    kick: 6,
    wave: 300,
    waveLight: 0.55,
    blaze: 0.5,
    sway: 0.5,
    dust: 3,
    gong: 0.03,
  },
  2: {
    press: 0.36,
    kick: 14,
    wave: 560,
    waveLight: 1,
    blaze: 1,
    sway: 1,
    dust: 6,
    gong: 0.055,
  },
  3: {
    press: 0.5,
    kick: 30,
    wave: 1500,
    waveLight: 1,
    blaze: 2,
    sway: 2.4,
    dust: 16,
    gong: 0.13,
  },
}

/** Null is none of it: all is as it was. */
export const amounts = () => AMOUNTS[oomph()]
