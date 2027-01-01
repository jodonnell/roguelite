import type { Feller } from "@/src/sim/feller"
import { foes } from "@/src/sim/foes"
import { isLord, type LordName } from "@/src/sim/lords"
import type { AttackOf } from "@/src/sim/revenge/attacks"
import { deedOf } from "@/src/sim/revenge/memory"

/*
 * What everybody in the castle calls the attacks of the lords: by what one sees. The
 * page after a run, and the lord itself, call each by the same name.
 */

/** What it did to somebody, and what it was: "Flattened" by the "belly flop". */
type Name = readonly [did: string, deed: string]

const NAMES: {
  readonly [L in LordName]: Readonly<Record<AttackOf<L>, Name>>
} = {
  tollcrab: {
    scuttle: ["Run over", "claws-first gallop"],
    toll: ["Rung out", "bell slam"],
    clapper: ["Knocked flat", "boomerang clapper"],
    peal: ["Chipped away", "bell-chip shower"],
    hang: ["Squashed", "ceiling drop"],
    nip: ["Pinched", "bare-bottomed pinch"],
    pounce: ["Sat on", "bare-bottomed leap"],
    pull: ["Moved out", "flying house"],
    guest: ["Put up for good", "guest bell"],
  },
  huffkin: {
    barge: ["Bounced", "belly barge"],
    puffs: ["Dusted off", "dusty cough"],
    chord: ["Blown over", "big oompah"],
    pogo: ["Trampled", "organ-pipe pogo"],
    rope: ["Tripped up", "skipping rope"],
    umbrella: ["Rained off", "musical rain"],
  },
  treble: {
    timber: ["Flattened", "swooning face-plant"],
    scale: ["Nailed", "falling notes"],
    skylark: ["Landed on", "rocket solo"],
    yodel: ["Blown away", "cracked yodel"],
    umbrella: ["Rained off", "musical rain"],
  },
  eiderdowager: {
    swoop: ["Swept up", "belly slide"],
    tuck: ["Flattened", "belly flop"],
    pillows: ["Pillowed", "pillow bombing"],
    quills: ["Pinned", "fan of quills"],
    hem: ["Stitched up", "needlework"],
    honk: ["Blown over", "enormous honk"],
    leak: ["Bowled over", "runaway-balloon trick"],
    moult: ["Snowed under", "feather storm"],
  },
  hundredwight: {
    heave: ["Flattened", "tiny hop"],
    ounces: ["Pelted", "flying Ounces"],
    whirl: ["Swatted", "hula hoop"],
    leap: ["Sat on", "seesaw leap"],
    hang: ["Flattened", "falling moon"],
    bowl: ["Bowled out", "bowling"],
    plumb: ["Conked", "Plumb on a string"],
  },
  bridegone: {
    boots: ["Booted out", "lucky boots"],
    feet: ["Run over", "cold feet"],
    pots: ["Swept up", "chimney exit"],
    string: ["Kettled", "kettles on a string"],
  },
  notarantula: {
    bath: ["Bathed", "copper bath"],
    carpet: ["Rolled over", "good carpet"],
    silver: ["Served", "best silver"],
    cat: ["Sat on", "granny's cat"],
  },
  insomniarch: {
    snuff: ["Snuffed out", "candle snuffer"],
    crook: ["Hooked", "sheep hook"],
    sheep: ["Counted out", "counted sheep"],
    clocks: ["Rung up", "alarm clocks"],
  },
  butlerfly: {
    china: ["Served", "flying china"],
    cloche: ["Bowled over", "silver dome"],
    napkin: ["Flicked off", "folded napkin"],
    above: ["Waited on", "dinner from above"],
    cloth: ["Cleared away", "tablecloth trick"],
    pudding: ["Had for dessert", "burning pudding"],
  },
  stenotaph: {
    stamp: ["Filed", "rubber stamp"],
    cross: ["Crossed out", "great big X"],
    blots: ["Blotted out", "ink rain"],
    rule: ["Underlined", "ruled line"],
    bellows: ["Run over", "borrowed bellows"],
    quilt: ["Flattened", "borrowed quilt"],
    clapper: ["Knocked flat", "borrowed clapper"],
    stop: ["Ended", "full stop"],
    stays: ["Struck out", "crossed-out page"],
    echo: ["Done in", "instant replay"],
  },
  nobody: {
    slap: ["Patted flat", "goodnight pat"],
    sweep: ["Wiped up", "floor wipe"],
    clap: ["Applauded", "one-man applause"],
  },
  tallboyar: {
    grabs: ["Brushed off", "sleeve with no hand in it"],
    shuts: ["Put away", "slammed drawer"],
    drops: ["Kept from moths", "mothball hail"],
    leans: ["Shrugged off", "three-storey shrug"],
  },
}

const nameOf = (by: LordName, attack: string): Name =>
  (NAMES[by] as Readonly<Record<string, Name>>)[attack]

/** What it is called. */
export const deedName = (by: LordName, attack: string): string =>
  nameOf(by, attack)[1]

/** What one calls a lord in the middle of a sentence. */
export const lordName = (by: LordName): string => {
  const { name } = foes[by]
  const isOwnName = by === "huffkin" || by === "treble" || by === "nobody"
  return isOwnName ? name : `the ${name}`
}

/** What a lord did to somebody, if it was one: the page after a run begins with it. */
export const deedLine = (by: Feller | null): string | null => {
  const deed = deedOf(by)
  if (!deed || !isLord(deed.by)) return null
  const [did, what] = nameOf(deed.by, deed.attack)
  return `${did} by the ${what} of ${lordName(deed.by)}.`
}
