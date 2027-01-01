import { playKin } from "../kin"
import { playFun } from "../fun"
import { playFoot, playLucky } from "../lucky"
import { playVow } from "../promises"
import { playWild } from "../wild"
import { playHunter, playNearing } from "../hunter"
import { playCandle, playCandleLit, playDeed } from "../candles"
import { descentSounds } from "../descent"
import { playFolk } from "../folk"
import { playOddment, playSecret } from "../secrets"
import { playSweep } from "../sweep"
import { playFriend } from "../hidden"
import { glow } from "../glass"
import { chime, thump } from "../materials"
import {
  bossFalls,
  burstOfLight,
  paid,
  paidMore,
  lightRuns,
  windowBursts,
} from "../moments"
import { pitchOf, rising } from "../scale"
import { bell, later, noise, tone } from "../synth"
import { playLordDoor, playThroughDoor } from "../lordDoors"
import type { Sounds } from "./sounds"

/** Rooms, from the door to the last of the color. */
export const soundsOfRooms: Sounds = {
  room(synth) {
    // A large page turns.
    const page = { attack: 0.12, length: 0.24, loud: 0.2, q: 0.8 }
    noise(synth, { from: 700, to: 2600, ...page })
    const latch = { after: 0.26, length: 0.08, loud: 0.17 }
    tone(synth, { from: 170, to: 90, ...latch })
  },
  colorGrew(synth, { color }) {
    const from = Math.round(color * 4)
    for (let i = 0; i < 3; i += 1) {
      const at = later(synth, 0.16 + i * 0.08)
      chime(at, rising(from + i), 0.1, 0.6)
      glow(at, rising(from + i), 0.08)
    }
  },
  roomCleared: (synth, { foes }) => burstOfLight(later(synth, 0.2), foes),
  cleared: (synth) => paid(synth),
  quick: (synth, { isWhole }) => paidMore(synth, isWhole),
  lordDoor: (synth, { lord, isKnown }) => playLordDoor(synth, lord, isKnown),
  throughDoor: (synth, { lord, beat, near }) =>
    playThroughDoor(synth, lord, beat, near),
  bossWoke(synth, { falls }) {
    if (falls) {
      bossFalls(synth)
      return
    }
    const at = later(synth, 0.35)
    thump(at, 42, 0.5, 0.5)
    bell(at, { pitch: pitchOf("D3"), length: 3.6, loud: 0.5, bent: 0.018 })
    const door = { attack: 0.25, length: 0.3, loud: 0.3 }
    noise(synth, { filter: "lowpass", from: 500, to: 160, ...door })
  },
  won: (synth) => windowBursts(synth),
  castleLit: (synth, cue) => lightRuns(synth, cue),
  ...descentSounds,
  candleLit: playCandleLit,
  deed: playDeed,
  candle: (synth, { candle, what }) => playCandle(synth, candle, what),
  hunter: (synth, { what }) => playHunter(synth, what),
  fun: (synth, { what, force }) => playFun(synth, what, force),
  hunterNears: (synth, { near }) => playNearing(synth, near),
  kin: (synth, { what }) => playKin(synth, what),
  lucky: (synth, { what }) => playLucky(synth, what),
  vow: (synth, { what }) => playVow(synth, what),
  wild: (synth, { what }) => playWild(synth, what),
  luckyFoot: (synth, { heft, drops }) => playFoot(synth, heft, drops),
  friend: (synth, { what }) => playFriend(synth, what),
  secret: (synth, { what, pane }) => playSecret(synth, what, pane),
  oddment: (synth, { what }) => playOddment(synth, what),
  ownThing: (synth, { what }) =>
    playOddment(synth, what === "found" ? "opens" : "spoon"),
  lowSecret: (synth) => playOddment(synth, "opens"),
  sweep: (synth, { what }) => playSweep(synth, what),
  folk: (synth, { folk, what }) => playFolk(synth, folk, what),
}
