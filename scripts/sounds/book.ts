import { belfrySounds } from "@/src/sound/pages/belfry"
import { candleNames } from "@/src/sim/candles"
import { champions } from "@/src/sim/champions"
import { findNames } from "@/src/sim/finds"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { ATTACKS as INSOMNIARCH_ATTACKS } from "@/src/sim/foes/insomniarchAttacks"
import { ATTACKS as BRIDEGONE_ATTACKS } from "@/src/sim/foes/bridegoneAttacks"
import { ATTACKS as BUTLERFLY_ATTACKS } from "@/src/sim/foes/butlerflyAttacks"
import { ATTACKS as HUNDREDWIGHT_ATTACKS } from "@/src/sim/foes/hundredwightAttacks"
import { ATTACKS as NOBODYS_ATTACKS } from "@/src/sim/foes/nobodyAttacks"
import { ATTACKS as STENOTAPH_ATTACKS } from "@/src/sim/foes/stenotaphAttacks"
import { ATTACKS as TOLLCRAB_ATTACKS } from "@/src/sim/foes/tollcrabAttacks"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type PairName, pairs } from "@/src/sim/pairs"
import { parts } from "@/src/sim/parts"
import { spells } from "@/src/sim/spells"
import { traps } from "@/src/sim/traps"
import { weapons } from "@/src/sim/weapons"
import type { Cue } from "@/src/sound/cues"
import {
  anticWords,
  featWords,
  candleWords,
  folkWords,
  furnitureWords,
  knackWords,
  powerWords,
} from "./words"

/** One sound of the game, under the name that it has on its page. */
export type Entry = Readonly<{ name: string; cue: Cue }>
export type Book = Readonly<Record<string, readonly Entry[]>>

const keysOf = <Name extends string>(
  of: Readonly<Partial<Record<Name, unknown>>>,
) => Object.keys(of) as Name[]
/** Only names from the lists of the game get in here, so each is a cue. */
const cueOf = (cue: Readonly<Record<string, unknown>>): Cue =>
  ({ side: 0, x: 0, y: 0, voices: [], ...cue }) as unknown as Cue
const entry = (
  name: string,
  cue: Readonly<Record<string, unknown>>,
): Entry => ({
  name,
  cue: cueOf(cue),
})
const split = (told: string) => {
  const [who, ...what] = told.split(" ")
  return [who, what.join(" ")] as const
}

/** All attacks of the foes that have more than one, beside those of champions. */
const ATTACKS: Partial<Record<FoeName, readonly string[]>> = {
  battledore: ["", "return"],
  crumbailiff: ["roll"],
  dingle: ["", "drop"],
  eiderdowager: [
    "swoop",
    "quills",
    "tuck",
    "pillows",
    "hem",
    "honk",
    "moult",
    "leak",
  ],
  tallboyar: ["shuts", "grabs", "drops", "leans"],
  hundredwight: Object.keys(HUNDREDWIGHT_ATTACKS),
  huffkin: ["barge", "puffs", "chord", "skylark", "pogo", "rope", "umbrella"],
  omnibus: ["", "snap"],
  insomniarch: Object.keys(INSOMNIARCH_ATTACKS),
  bridegone: Object.keys(BRIDEGONE_ATTACKS),
  butlerfly: Object.keys(BUTLERFLY_ATTACKS),
  puddlewick: ["", "round"],
  slipsmith: ["oil", "squirt"],
  sloshpot: ["", "lead"],
  stenotaph: Object.keys(STENOTAPH_ATTACKS),
  nobody: Object.keys(NOBODYS_ATTACKS),
  notarantula: ["bath", "carpet", "silver", "cat", "tea"],
  tapewyrm: ["", "reel"],
  tollcrab: Object.keys(TOLLCRAB_ATTACKS),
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
  vespergilt: ["dons", "rush", "purse", "drop", "throw", "rain"],
}
/** The halls of the lords, each of which has a door that is heard. */
const LORDS_HALLS = parts.map(({ boss }) => boss)
const foeNames = keysOf(foes)
const isLord = (foe: FoeName) => !!(foes[foe] as FoeKind).isBoss

const windups = (): Entry[] =>
  foeNames.flatMap((foe) =>
    (ATTACKS[foe] ?? [""]).map((attack) =>
      entry(`${foe} ${attack}`.trim(), {
        type: "foeWindup",
        foe,
        attack,
        pace: 1,
        turn: 0,
      }),
    ),
  )
/** Some pairs get ready for more than one thing, one after the other. */
const pairOf = (type: string, told: string): Entry => {
  const [pair, turn] = split(told)
  const [foe] = pairs[pair as PairName].leads
  return entry(told, { type, foe, attack: pair, pace: 1, turn: Number(turn) })
}
const tricks = (type: string): Entry[] => [
  ...keysOf(champions).map((foe) =>
    entry(`${foe} trick`, { type, foe, attack: "trick", pace: 1, turn: 0 }),
  ),
  ...[
    "airMail 1",
    "airMail 2",
    "bellwether 1",
    "borrowedHead 1",
    "pincers 1",
    "hungHat 1",
    "hungHat 2",
    "doubles 1",
    "fitting 1",
    "lightsOut 0",
    "lightsOut 1",
    "shownOut 0",
    "shownOut 1",
    "seedTime 1",
    "skittles 1",
  ].map((told) => pairOf(type, told)),
  ...["torch 1", "torch 2", "torch 3"].map((told) => pairOf(type, told)),
]

const foeSounds = (names: readonly FoeName[]): Entry[] =>
  names.flatMap((foe) => {
    const of = (attack: string) =>
      (["foeWindup", "foeStrike", "foeRest"] as const).map((type) =>
        entry(`${foe} ${attack} ${type.slice(3).toLowerCase()}`, {
          type,
          foe,
          attack,
          pace: 1,
          turn: 0,
          hasRammed: false,
        }),
      )
    return [
      entry(`${foe} idle`, {
        type: "foeIdle",
        foe,
        beat: 1,
        isLaden: false,
        attack: "",
      }),
      ...(ATTACKS[foe] ?? [""]).flatMap(of),
      entry(`${foe} hit`, hitOf(foe)),
      entry(`${foe} fell`, { type: "foeFell", kind: foe, direction: 1 }),
    ]
  })
const hitOf = (foe: FoeName, weapon: string | null = null) => ({
  type: "foeHit",
  foe,
  damage: 10,
  weapon,
  streak: 0,
  hero: null as HeroName | null,
})

const alone = (names: readonly string[]) =>
  names.map((type) => entry(type, { type }))

/** Everything there is to be heard, in groups that belong together. */
export const readBook = (): Book => ({
  clearing: [
    entry("the light comes back", { type: "roomCleared", foes: 8 }),
    entry("cleared", { type: "cleared", gold: 20 }),
    entry("swift", { type: "quick", gold: 16, isWhole: true }),
    entry("in good time", { type: "quick", gold: 6, isWhole: false }),
  ],
  "the hero": [
    ...alone([
      "jump",
      "airJump",
      "land",
      "plunge",
      "slam",
      "bounce",
      "helm",
      "calm",
      "noWayDown",
      "readied",
      "heroFell",
    ]),
    ...keysOf(heroes).flatMap((hero) => [
      entry(`${hero} swings`, {
        type: "swing",
        hero,
        heft: 0.4,
        windupSeconds: 0.08,
        cuts: 1,
        weapon: null,
        stage: 0,
      }),
      entry(`${hero} hits`, { ...hitOf("biter"), hero }),
      entry(`${hero} dashes`, { type: "dash", hero, direction: 1 }),
      entry(`${hero} is hurt`, { type: "heroHurt", hero, damage: 10 }),
      entry(`${hero} can again`, { type: "knackReady", hero }),
    ]),
    ...keysOf(weapons).flatMap((weapon) => [
      entry(`${weapon} swings`, {
        type: "swing",
        heft: 0.4,
        windupSeconds: 0.1,
        cuts: 1,
        weapon,
      }),
      entry(`${weapon} hits`, hitOf("biter", weapon)),
    ]),
  ],
  knacks: knackWords().map((told) => {
    const [hero, what] = split(told)
    return entry(told, { type: "knack", hero, what, force: 0.3 })
  }),
  warnings: [
    ...windups(),
    ...tricks("foeWindup"),
    ...keysOf(traps).map((trap) =>
      entry(`trap ${trap}`, { type: "trap", trap, act: "windup" }),
    ),
    ...["dinnerGong", "flatIron", "toyRam"].map((piece) =>
      entry(piece, { type: "furniture", piece, what: "warns", id: 0 }),
    ),
    ...["mouseTrap creaks", "chandelier cut", "saw cracks", "cannon burns"].map(
      (told) => {
        const [piece, what] = split(told)
        return entry(told, { type: "furniture", piece, what, id: 0 })
      },
    ),
    ...["backtalker warns", "hungryRoom opens", "shortWick opens"].map(
      (told) => {
        const [candle, what] = split(told)
        return entry(told, { type: "candle", candle, what, reach: 90 })
      },
    ),
  ],
  foes: foeSounds(foeNames.filter((foe) => !isLord(foe))),
  lords: [
    ...foeSounds(foeNames.filter(isLord)),
    ...["tangled", "stuffed", "snapped", "batted"].map((how) =>
      entry(`floored ${how}`, { type: "floored", how }),
    ),
    ...alone(["quarrel", "wary", "flat", "pump", "seam", "honk"]),
    ...LORDS_HALLS.flatMap((lord) => [
      ...[0, 1, 2].map((beat) =>
        entry(`through the door of ${lord} ${beat + 1}`, {
          type: "throughDoor",
          lord,
          beat,
          near: 1,
        }),
      ),
      ...[false, true].map((isKnown) =>
        entry(`the door of ${lord}${isKnown ? ", known" : ""}`, {
          type: "lordDoor",
          lord,
          isKnown,
        }),
      ),
    ]),
  ],
  champions: [
    ...tricks("foeWindup"),
    ...tricks("foeStrike"),
    ...alone([
      "bounced",
      "sentBack",
      "splash",
      "crash",
      "chime",
      "gatesShut",
      "gatesOpened",
      "spikesFold",
      "fellOff",
      "waveComes",
      "arrived",
    ]),
    entry("hails", { type: "hails", kind: "biter" }),
    ...featWords().map((told) => {
      const [kind, what] = split(told)
      return entry(`${told} feat`, { type: "feat", kind, what })
    }),
    entry("crownFell", { type: "crownFell", kind: "biter" }),
  ],
  antics: [
    ...anticWords().map((told) => {
      const [foe, what] = split(told)
      return entry(told, { type: "antic", foe, what })
    }),
    ...alone(["verdict", "bonk", "oiled", "slip", "thud"]),
    ...[1, 2, 3].map((value) =>
      entry(`peep ${value}`, { type: "peep", value }),
    ),
  ],
  shots: [
    "ball",
    "blot",
    "button",
    "mothball",
    "candle",
    "charm",
    "chick",
    "china",
    "chip",
    "down",
    "drop",
    "ember",
    "firefly",
    "flame",
    "fluff",
    "gust",
    "hoot",
    "letter",
    "note",
    "penny",
    "pillow",
    "puddle",
    "puff",
    "quaver",
    "quill",
    "seed",
    "shard",
    "slate",
    "boot",
    "slipper",
    "soup",
    "spark",
    "star",
    "tread",
    "wave",
  ].map((shot) => entry(shot, { type: "burst", shot })),
  furniture: [
    ...furnitureWords()
      .filter((told) => !told.endsWith(" warns"))
      .map((told) => {
        const [piece, what] = split(told)
        return entry(told, { type: "furniture", piece, what, id: 0 })
      }),
    // What the way home tells is in the rules of going home.
    ...["takes", "rings", "lets", "drops", "hoists"].map((what) =>
      entry(`washBasket ${what}`, {
        type: "furniture",
        piece: "washBasket",
        what,
        id: 0,
      }),
    ),
    ...["dinnerGong", "flatIron", "toyRam"].map((piece) =>
      entry(`${piece} warns`, {
        type: "furniture",
        piece,
        what: "warns",
        id: 0,
      }),
    ),
    entry("knock", { type: "knock", isHit: true, id: 0 }),
    entry("rattle", { type: "knock", isHit: false, id: 0 }),
    ...alone(["bong", "slammed", "butted"]),
    entry("crushed", { type: "crushed", foe: 0, harm: 60, direction: 1 }),
  ],
  secrets: [
    entry("opens", { type: "secret", what: "opens", secret: null, pane: 0 }),
    ...[0, 1].map((pane) =>
      entry(`pane ${pane + 1}`, {
        type: "secret",
        what: "pane",
        secret: null,
        pane,
      }),
    ),
    ...["again", "whole", "family", "strikes"].map((what) =>
      entry(what, { type: "secret", what, secret: null, pane: 0 }),
    ),
  ],
  traps: keysOf(traps).flatMap((trap) =>
    ["windup", "strike", "blow", "right", "prize", "solved", "woke"].map(
      (act) => entry(`${trap} ${act}`, { type: "trap", trap, act }),
    ),
  ),
  candles: [
    ...candleWords().map((told) => {
      const [candle, what] = split(told)
      return entry(told, { type: "candle", candle, what, reach: 100 })
    }),
    ...[1, 5, candleNames.length].map((count) =>
      entry(`lit ${count}`, { type: "candleLit", count, isOut: false }),
    ),
    entry("put out", { type: "candleLit", count: 1, isOut: true }),
  ],
  "the pages": [
    entry("deed", { type: "deed", deed: "" }),
    ...[1, 2, 3].map((part) => entry(`ending ${part}`, { type: "told", part })),
    ...alone([
      "begun",
      "turnedPage",
      "tooDear",
      "setOut",
      "dayBroke",
      "chronicleOpened",
      "wardrobeOpened",
      "waitsForKey",
      "keySet",
      "keyRefused",
      "keysReset",
      "won",
      "toll",
    ]),
    entry("chose", { type: "chose", heir: null }),
    entry("heir", { type: "chose", heir: 1 }),
    entry("bought", { type: "bought", level: 4, isFull: false }),
    entry("a piece is made", { type: "pieceMade", tier: 1 }),
    entry("bought the last", { type: "bought", level: 9, isFull: true }),
    entry("light left", { type: "lightLeft" }),
    ...Object.keys(belfrySounds).map((what) =>
      entry(`belfry ${what}`, { type: "belfry", what, lit: 3 }),
    ),
    entry("light came", { type: "lightCame", hasWon: false }),
    ...["comes", "pats", "scoops", "flings", "leaves"].map((what) =>
      entry(`sweep ${what}`, { type: "sweep", what }),
    ),
  ],
  gear: [
    ...powerWords().map((told) => {
      const [set, what] = split(told)
      return entry(told, { type: "power", set, what, reach: 100 })
    }),
    ...[0, 1, 2, 3, 4].map((tier) =>
      entry(`left ${tier}`, { type: "printLeft", tier }),
    ),
    entry("taken", { type: "printTaken", tier: 2 }),
    ...[
      "nightPorter",
      "latePost",
      "sundayBell",
      "lamplighter",
      "lastFair",
      "smallHours",
      "skittleAlley",
      "kiteWeather",
    ].flatMap((set) =>
      [2, 3].map((count) =>
        entry(`${set} woke ${count}`, { type: "setWoke", set, count }),
      ),
    ),
  ],
  spells: keysOf(spells).flatMap((spell) =>
    [
      "found",
      "taken",
      "ready",
      "cast",
      "failed",
      "came",
      "worked",
      "struck",
      "ended",
    ].map((deed) => entry(`${spell} ${deed}`, { type: "spell", spell, deed })),
  ),
  finds: [
    ...findNames.map((find) => entry(find, { type: "find", find, reach: 90 })),
    ...alone(["nip", "bundle", "cards", "browse", "gained", "umbrella"]),
    entry("coin", { type: "coin", row: 0 }),
    entry("coin 5", { type: "coin", row: 5 }),
    entry("cake", { type: "cake" }),
    entry("jar", { type: "propHit", prop: "jar", isBroken: true }),
    entry("chest", { type: "propHit", prop: "chest", isBroken: true }),
    ...[
      ["luckyPenny", "lucky"],
      ["nimbleWrists", "round"],
      ["cloudBoots", "kick"],
      ["heavyHeels", "heave"],
      ["brambleGarters", "thorns"],
      ["spareEgg", "shell"],
      ["doorKnocker", "knocks"],
      ["fallingPiano", "lands"],
      ["helpingHand", "comes"],
      ["helpingHand", "sweeps"],
      ["secondWave", "rolls"],
      ["thunderHooves", "strikes"],
      ["youngest", "crouches"],
      ["youngest", "pecks"],
      ["youngest", "grows"],
      ["henWings", "opens"],
      ["henWings", "beats"],
      ["henWings", "tires"],
      ["longSecond", "begins"],
      ["longSecond", "ends"],
      ["longGoodbye", "leaves"],
      ["longGoodbye", "knocks"],
      ["longGoodbye", "bursts"],
      ["firmHandshake", "shakes"],
    ].map(([upgrade, what]) =>
      entry(`${upgrade} ${what}`, { type: "upgrade", upgrade, what, reach: 1 }),
    ),
  ],
  folk: folkWords().map((told) => {
    const [folk, what] = split(told)
    return entry(told, { type: "folk", folk, what, gold: 0, health: 0 })
  }),
})
