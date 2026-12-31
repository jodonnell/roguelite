import type { FoeName } from "@/src/sim/foes"

/** What is only true of one kind of foe, as it falls. */
export const FOE_LINES: Readonly<Record<FoeName, readonly string[]>> = {
  biter: [
    "% closed the book for good.",
    "The Biter ended in the middle of a sentence.",
    "It was a gripping read, mostly of the leg.",
  ],
  buttress: [
    "The Buttress no longer holds anything up.",
    "It had stood for centuries. It didn't stand for this.",
    "The front was very well defended.",
  ],
  candleback: [
    "The Candleback went out for the evening.",
    "% blew it out and made a wish.",
    "It burned at both ends, and now at neither.",
  ],
  cousin: [
    "Cousin Grabbeth gave it all back, from a height.",
    "It stays in the family, said %, and kept it.",
    "The balloon went first. The dignity had left before.",
  ],
  dingle: [
    "The last thing the Dingle rang was wrong.",
    "Nobody will answer that bell again.",
    "Ding, said the Dingle, and left out the dong.",
  ],
  glimmer: [
    "The glimmer of hope was somebody else’s. % put it out.",
    "Not this time, said %, and wet two fingers.",
    "It had only wanted five more minutes.",
  ],
  leaflet: [
    "The Leaflet had nothing on the back.",
    "% turned over a new leaf, firmly.",
    "It was only a pamphlet, but it had a point.",
  ],
  moonbob: [
    "The Moonbob set, a little early.",
    "Down came the moon, with a small bob.",
    "There is one night less this month.",
  ],
  omnibus: [
    "All volumes of the Omnibus were discontinued.",
    "The Omnibus was long, and could have used an editor.",
    "It had an index. % was under T, for trouble.",
  ],
  overdue: [
    "The Overdue has been returned, with a fine.",
    "The fine was paid in full, and in the face.",
    "Shh, said the Overdue, and then took the advice.",
  ],
  puddlewick: [
    "The Puddlewick became mostly puddle.",
    "It melted away, as compliments do.",
    "Mind the wax, said %, to nobody.",
  ],
  sloshpot: [
    "The Sloshpot was all out of words.",
    "Ink everywhere, and nothing written.",
    "That will not come out of the rug.",
  ],
  tollcrab: [
    "The Tollcrab waived the toll.",
    "The great bell cracked, and % took the credit.",
    "It had asked for change, and got it.",
  ],
  eiderdowager: [
    "The Eiderdowager was put to bed.",
    "There were feathers until Thursday.",
    "She came apart at the seams. It had been a long evening.",
  ],
  huffkin: [
    "Huffkin was out of breath, for good this time.",
    "The bellows sighed. It was the last sigh in them.",
    "He had huffed. It had not been enough.",
  ],
  treble: [
    "Dame Treble ended on a high note.",
    "The fat pipes were spared. The tall one was not.",
    "Nobody asked for an encore.",
  ],
}
