import type { FoeName } from "@/src/sim/foes"
import { ATTACKS as INSOMNIARCH } from "@/src/sim/foes/insomniarchAttacks"
import { ATTACKS as BRIDEGONE } from "@/src/sim/foes/bridegoneAttacks"
import { ATTACKS as BUTLERFLY } from "@/src/sim/foes/butlerflyAttacks"
import { ATTACKS as HUNDREDWIGHT } from "@/src/sim/foes/hundredwightAttacks"
import { ATTACKS as NOBODYS } from "@/src/sim/foes/nobodyAttacks"
import { ATTACKS as STENOTAPH } from "@/src/sim/foes/stenotaphAttacks"
import { ATTACKS as TOLLCRAB } from "@/src/sim/foes/tollcrabAttacks"
import { ATTACKS as TALLBOYAR } from "@/src/sim/foes/tallboyarAttacks"
import { PULLS } from "@/src/sim/foes/tapewyrm"
import { DON_STEPS } from "@/src/sim/foes/vespergilt"
import type { LordName } from "@/src/sim/lords"

/*
 * All that foes wind up for, each of which warns with a sound of its own. The tests listen
 * to them, and so does `npm run sounds`.
 */

/** Every lord has to be here. */
const OF_LORDS: Readonly<Record<LordName, readonly string[]>> = {
  tollcrab: Object.keys(TOLLCRAB),
  butlerfly: Object.keys(BUTLERFLY),
  huffkin: [
    "barge",
    "puffs",
    "chord",
    "flop",
    "skylark",
    "pogo",
    "rope",
    "umbrella",
  ],
  treble: [
    "timber",
    "scale",
    "chord",
    "skylark",
    "dive",
    "yodel",
    "rope",
    "umbrella",
  ],
  insomniarch: Object.keys(INSOMNIARCH),
  eiderdowager: [
    "swoop",
    "recoil",
    "tuck",
    "pillows",
    "peck",
    "flop",
    "honk",
    "leak",
  ],
  tallboyar: Object.keys(TALLBOYAR),
  hundredwight: Object.keys(HUNDREDWIGHT),
  bridegone: Object.keys(BRIDEGONE),
  stenotaph: Object.keys(STENOTAPH),
  notarantula: ["bath", "carpet", "cat", "all", "stab", "sign", "stamp"],
  nobody: Object.keys(NOBODYS),
}

/** The attacks of each foe that has more than one. */
export const WINDUPS: Readonly<Partial<Record<FoeName, readonly string[]>>> = {
  ...OF_LORDS,
  battledore: ["", "return"],
  crumbailiff: ["roll"],
  tapewyrm: ["", "reel"],
  vespergilt: ["dons", "rush", "purse", "drop", "throw", "rain"],
}

/** These need something that isn't here, such as a partner: so it is written down. */
export const WINDUP_STEPS: Readonly<Record<string, number>> = {
  // From where the cloth is in his hand
  "butlerfly cloth": 56,
  "battledore return": 14,
  "tapewyrm reel": PULLS.ends,
  "huffkin barge": 68,
  "huffkin puffs": 54,
  "huffkin chord": 60,
  "huffkin flop": 58,
  "huffkin skylark": 54,
  "huffkin pogo": 56,
  "huffkin rope": 48,
  "huffkin umbrella": 50,
  "treble timber": 68,
  "treble scale": 46,
  "treble chord": 60,
  "treble skylark": 54,
  "treble dive": 56,
  "treble yodel": 56,
  "treble rope": 48,
  "treble umbrella": 50,
  "vespergilt dons": DON_STEPS,
}
