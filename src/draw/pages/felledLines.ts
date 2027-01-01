import { champions } from "@/src/sim/champions"
import type { Feller, HarmfulFind, HarmfulQuirk } from "@/src/sim/feller"
import { type FoeName, foes } from "@/src/sim/foes"
import type { CandleName } from "@/src/sim/candles"
import type { FurnitureName } from "@/src/sim/furniture"
import { type TrapName, traps } from "@/src/sim/traps"

/*
 * How the storybook says who or what felled an heir, with # for that one's name.
 * What has no line of its own yet gets a plain one.
 */

const BY_FOE: Partial<Record<FoeName, string>> = {
  battledore: "A Battledore served, and # didn't return.",
  biter: "# was bitten by a Biter, and never got to the end of the book.",
  buttress: "A Buttress leaned on #, as buttresses do.",
  candleback: "A Candleback put out #'s light, and kept its own.",
  circumspect: "A Circumspect drew the line, and it was at #.",
  cousin: "Treasurer Grabbeth has #'s gold now, and tells it differently.",
  crumbailiff: "# stood on a Crumbailiff's mat, and hadn't wiped any feet.",
  dandelord: "A Dandelord asked # about its hair. There was a wrong answer.",
  dingle: "A Dingle rang, and it was for #.",
  eavesdropper: "An Eavesdropper heard # coming, and told everybody.",
  eiderdowager: "The Eiderdowager put # to bed, far too early.",
  tallboyar: "The Tallboyar put # away, in the third drawer from the top.",
  fortywink: "# woke a Fortywink. Let sleeping potatoes lie.",
  gavelkind: "A Gavelkind found # guilty. There was no appeal.",
  hatboa: "# jumped, and a Hatboa jumped higher.",
  huffkin: "Huffkin huffed, and # was puffed right out of the castle.",
  inglecrook: "The Inglecrook took # in. It was very warm of it.",
  hushpuppet: "A Hushpuppet asked # for silence, and got a lot of it.",
  leaflet: "# fell to a paper cut. The Leaflet is very sorry.",
  lonesole: "A Lonesole tried # on for size, from above.",
  lumbago: "A Lumbago put its back out, and # stubbed a toe for good.",
  moonbob: "A Moonbob swung by. # should have swung away.",
  nobody: "Nobody got #. It is quite true. Look under the bed.",
  notarantula: "The Notarantula read out what # gets. # got it.",
  omnibus: "An Omnibus came down on #, all volumes at once.",
  overdue: "An Overdue came to collect, and # was the fine.",
  pewter: "A Pewter wanted to sit down, and # was in its place.",
  puddlewick: "A Puddlewick dripped on #, who was not waxproof.",
  rubric: "A Rubric took # for a mistake, and rubbed it out.",
  skylurk: "A Skylurk lifted #'s spirits, and then it shut.",
  rodomontade: "A Rodomontade ducked, and # was the tallest one there.",
  slipsmith: "# slipped up. The Slipsmith had seen to that.",
  sockdolager: "A Sockdolager blew, and # went with the wind.",
  sloshpot: "A Sloshpot was spilled all over #. It won't wash out.",
  stenotaph: "The Stenotaph put a full stop after #.",
  tapewyrm: "A Tapewyrm measured #, who came up a little short.",
  tollcrab: "The Tollcrab asked for its toll. It was #.",
  treble: "Dame Treble hit a high note. She also hit #.",
  yolkel: "A Yolkel looked up to #, and then came down.",
  vespergilt: "The Vespergilt has # on deposit now, purse and all.",
}

const BY_CHAMPION: Partial<Record<FoeName, string>> = {
  biter: "Sir Hardback closed the book on #.",
  buttress: "Old Cornerstone wouldn't budge. # did.",
  candleback: "Many Returns blew out the candles, and # with them.",
  dingle: "Madam Carillon struck the hour, and then she struck #.",
  leaflet: "# never got past Page One.",
  moonbob: "Mother Gibbous waxed, and # waned.",
  omnibus: "The Complete Works came out, and landed on #.",
  overdue: "Matron Hush said hush, and # did.",
  puddlewick: "Nanny Drip came to visit, and # never heard the end of it.",
  sloshpot: "Count Bottomless counted to one. It was #.",
}

const BY_PIECE: Partial<Record<FurnitureName, string>> = {
  chandelier: "A chandelier came down to meet #.",
  cheese: "# was run over by a cheese. The ringers won't speak of it.",
  flatIron: "An iron came down, and # was very well pressed.",
  greatRecord: "# was done in by #'s own words. They were very good words.",
  inkNib: "One drop of ink, and # was a blot on the company.",
  mouseTrap: "# went for the cheese.",
  ownHouse: "The Tollcrab swung its house at #, and didn't miss.",
  thrownBell: "The Tollcrab had made up its bell for #, who is staying.",
  readingPile: "# always meant to get through that pile of books.",
  saw: "# sawed right through it, and stood right under it.",
  toyRam: "# was run down by a toy. It is quite wound up about it.",
  whaleTail: "# was hit by a whale, long after the whale.",
}

const BY_TRAP: Partial<Record<TrapName, string>> = {
  choir: "The choir had forgotten its song, and blamed #.",
  lens: "# had a place in the sun, for a moment.",
  overboil: "The pot boiled over, and # was in the soup.",
  proofreader: "The Proofreader found a mistake. It was #.",
  quarterhand: "# was out of time, by a quarter of an hour.",
  rug: "# was swept under the rug, and is not to be mentioned.",
  snapfolio: "# got lost in a book. The book snapped.",
  toaster: "# was toast.",
  tolledfloor: "There had been a floor a moment ago, as # will tell you.",
  tomes: "History came down on #, one volume after the other.",
  cuckoo: "# jumped once too often. Somebody had been counting.",
  express: "# stood on the line. The train was on time.",
  mirror: "# lost an argument with a mirror.",
  needle: "# came back the same way. So did the needle.",
  usher: "# stayed for the end, and it came down.",
  hotoven: "# was done on one side, and then on the other.",
  lastword: "# was told to hush, in capitals.",
  snore: "# was snored off the roof.",
  upright: "# lay on the wrong half of the bed, under the piano.",
  blot: "# was blotted out in the middle of a sentence.",
  letters: "# never wrote back. The letters came by themselves.",
  yawn: "# was bored to death, or rather yawned at.",
}

const BY_CANDLE: Partial<Record<CandleName, string>> = {
  backtalker: "# struck well. The Backtalker said the same.",
  hungryRoom: "# was a light supper for the Hungry Room.",
  shortWick: "# ran out of light. The dark had been waiting for that.",
  lastWord: "# had as good as won. The Last Word thought otherwise.",
}

const BY_QUIRK: Record<HarmfulQuirk, string> = {
  birthday: "# unwrapped one present too many. It went bang.",
  giantSteps: "# walked like a giant, and the roof agreed.",
}

const BY_FIND: Record<HarmfulFind, string> = {
  tickingParcel: "Nobody had sent the parcel. # was in when it came.",
}

const templateOf = (by: Feller | null): string => {
  switch (by?.type) {
    case "foe": {
      const { kind, isChampion } = by
      const champion = isChampion ? champions[kind] : undefined
      return champion
        ? (BY_CHAMPION[kind] ?? `# was no match for ${champion.name}.`)
        : (BY_FOE[kind] ?? `# was felled by the ${foes[kind].name}.`)
    }
    case "piece":
      return BY_PIECE[by.kind] ?? "# was felled by the furniture."
    case "trap":
      return BY_TRAP[by.kind] ?? `# was caught by the ${traps[by.kind].name}.`
    case "candle":
      return BY_CANDLE[by.kind] ?? "# had lit one candle too many."
    case "quirk":
      return BY_QUIRK[by.kind]
    case "find":
      return BY_FIND[by.kind]
    case "spikes":
      return "A hedge of spikes got #. It hadn't even moved."
    case undefined:
      return "Nobody saw what became of #."
  }
}

/** And about one that has quieted the bell. */
export const wonLine = (name: string): string =>
  `${name.split(" ")[0]} got all the way up, and told the bell to hush.`

/** One line about how an heir with this name met its end. */
export const lineOf = (by: Feller | null, name: string): string =>
  templateOf(by).replaceAll("#", name.split(" ")[0])

/** And about one that took a way home. */
export const homeLine = (name: string): string =>
  `${name.split(" ")[0]} was taken in with the sheets, folded, and given soup.`
