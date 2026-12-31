import { champions } from "@/src/sim/champions"
import type { Feller } from "@/src/sim/feller"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FurnitureName } from "@/src/sim/furniture"

/*
 * How the storybook says who or what felled an heir, with # for that one's name.
 * What has no line of its own yet gets a plain one.
 */

const BY_FOE: Partial<Record<FoeName, string>> = {
  biter: "# was bitten by a Biter, and never got to the end of the book.",
  buttress: "A Buttress leaned on #, as buttresses do.",
  candleback: "A Candleback put out #'s light, and kept its own.",
  dingle: "A Dingle rang, and it was for #.",
  eiderdowager: "The Eiderdowager put # to bed, far too early.",
  huffkin: "Huffkin huffed, and # was puffed right out of the castle.",
  leaflet: "# fell to a paper cut. The Leaflet is very sorry.",
  moonbob: "A Moonbob swung by. # should have swung away.",
  omnibus: "An Omnibus came down on #, all volumes at once.",
  overdue: "An Overdue came to collect, and # was the fine.",
  puddlewick: "A Puddlewick dripped on #, who was not waxproof.",
  sloshpot: "A Sloshpot was spilled all over #. It won't wash out.",
  tollcrab: "The Tollcrab asked for its toll. It was #.",
  treble: "Dame Treble hit a high note. She also hit #.",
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
  puddlewick: "Aunt Drip came to visit, and # never heard the end of it.",
  sloshpot: "Count Bottomless counted to one. It was #.",
}

const BY_PIECE: Partial<Record<FurnitureName, string>> = {
  chandelier: "A chandelier came down to meet #.",
  cheese: "# was run over by a cheese. The family won't speak of it.",
  inkNib: "One drop of ink, and # was a blot on the family.",
  mouseTrap: "# went for the cheese.",
  readingPile: "# always meant to get through that pile of books.",
  whaleTail: "# was hit by a whale, long after the whale.",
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
    case "spikes":
      return "A hedge of spikes got #. It hadn't even moved."
    case undefined:
      return "Nobody saw what became of #."
  }
}

/** One line about how an heir with this name met its end. */
export const lineOf = (by: Feller | null, name: string): string =>
  templateOf(by).replace("#", name.split(" ")[0])
