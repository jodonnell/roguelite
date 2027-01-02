import type { FoeName } from "@/src/sim/foes"
import { ofLords } from "../lords"

/** What is only true of one kind of foe, as it falls. Lords bring their own: see `lords/`. */
export const FOE_LINES: Readonly<Record<FoeName, readonly string[]>> = {
  ...ofLords("falls"),
  alphabite: [
    "The Alphabite was struck out.",
    "% read it once, and never again.",
    "It had been looking for its word. It was a short one.",
  ],
  battledore: [
    "Game, set, and splinters.",
    "The Battledore was beaten at its own game.",
    "The chick has asked not to be named.",
  ],
  biter: [
    "% closed the book for good.",
    "The Biter ended in the middle of a sentence.",
    "It was a gripping read, mostly of the leg.",
  ],
  blunderbust: [
    "The Blunderbust has lost all of his marbles now.",
    "He was a great man, from the shoulders up.",
    "% took him off his pedestal.",
  ],
  buttress: [
    "The Buttress no longer holds anything up.",
    "It had stood for centuries. It didn't stand for this.",
    "It fell as goats do: horns first.",
  ],
  candleback: [
    "The Candleback went out for the evening.",
    "% blew it out and made a wish.",
    "It burned at both ends, and now at neither.",
  ],
  cousin: [
    "Treasurer Grabbeth gave it all back, from a height.",
    "Back into the chest with it, said %, and counted twice.",
    "The balloon went first. The dignity had left before.",
  ],
  dandelord: [
    "The Dandelord went to seed.",
    "He was a weed, but only by birth.",
    "% made a wish, and it came true at once.",
  ],
  crumbailiff: [
    "The crumb is free to go.",
    "The Crumbailiff was relieved of its post, and of its crust.",
    "% stepped on the mat, and wiped the floor.",
  ],
  dingle: [
    "One Dingle less. It is hard to hear the difference.",
    "Nobody will answer that bell again.",
    "Ding, said the Dingle, and left out the dong.",
  ],
  glimmer: [
    "The glimmer of hope was somebody else’s. % put it out.",
    "Not this time, said %, and wet two fingers.",
    "It had only wanted five more minutes.",
  ],
  tureen: [
    "The soup was off. So was the lid.",
    "% sent it back to the kitchen, in pieces.",
    "No seconds today, said %.",
  ],
  fortywink: [
    "The Fortywink had one wink left. It took it.",
    "It had only just got to sleep.",
    "Let sleeping pillows lie, somebody had told %.",
  ],
  circumspect: [
    "The Circumspect had come full circle.",
    "It had always kept its distance. % hadn't.",
    "There was no point left in it.",
  ],
  gavelkind: [
    "The Gavelkind was overruled.",
    "% appealed, and was heard.",
    "Case closed. So was the lid.",
  ],
  highstrung: [
    "The Highstrung can let go now.",
    "% told it to go and fly itself.",
    "It had no strings attached. That was the trouble.",
  ],
  inglecrook: [
    "The Inglecrook has gone out. It didn't say where.",
    "% closed the door on it, and the matter.",
    "It bit off more than it could stew.",
  ],
  hushpuppet: [
    "The Hushpuppet got the silence it had asked for.",
    "Nobody was in it. % looked twice.",
    "Shh, it said, and for once it was speaking to itself.",
  ],
  hatboa: [
    "The Hatboa has been put back in its box.",
    "It looked down on everybody, and then up at %.",
    "There were feathers. There was no hat.",
  ],
  leaflet: [
    "The Leaflet had nothing on the back.",
    "% turned over a new leaf, firmly.",
    "It was only a pamphlet, but it had a point.",
  ],
  lonesole: [
    "The Lonesole has joined the other one.",
    "That was the last step. It was a small one.",
    "% showed it the boot.",
  ],
  lumbago: [
    "The Lumbago lay down flat, on doctor's orders.",
    "% put its back out, and then its light.",
    "It had always meant to stand up for itself.",
  ],
  moonbob: [
    "The Moonbob set, a little early.",
    "Down came the moon, with a small bob.",
    "There is one night less this month.",
  ],
  mortarboard: [
    "The Mortarboard threw its cap up for the last time.",
    "It had a first in throwing, and failed in ducking.",
    "% gave it a grinding it won't forget.",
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
  pewter: [
    "The Pewter may now be seated.",
    "It was a long service, and % sat through all of it.",
    "All rise, said the pew, and then it couldn't.",
  ],
  puddlewick: [
    "The Puddlewick became mostly puddle.",
    "It melted away, as compliments do.",
    "Mind the wax, said %, to nobody.",
  ],
  yolkel: [
    "The Yolkel wanted to be just like %. It was, briefly.",
    "It came out of its shell in the end.",
    "Sunny side up. It would have liked that.",
  ],
  rubric: [
    "The Rubric rubbed % up the wrong way.",
    "It was a mistake, and it was rubbed out.",
    "Nothing was left of it but crumbs.",
  ],
  skylurk: [
    "The Skylurk was shown the door, and took it badly.",
    "One of its eyes was the moon. It has gone home.",
    "% shut that window for good. There was a draft.",
  ],
  rodomontade: [
    "The Rodomontade was the tallest here. Now it is the longest.",
    "Pride comes before a flash.",
    "% cut the story short, and the teller with it.",
  ],
  slipsmith: [
    "The Slipsmith slipped up.",
    "Whoops, it said, and meant it.",
    "Everything squeaked a little without it.",
  ],
  sloshpot: [
    "The Sloshpot has put its lids down.",
    "Jam everywhere, and not one slice of toast.",
    "That will not come out of the rug.",
  ],
  sockdolager: [
    "The Sockdolager is out of breath, for good.",
    "The other one of the pair has been told.",
    "% put a sock in it.",
  ],
  tapewyrm: [
    "The Tapewyrm didn't measure up.",
    "It was cut short, by about a head.",
    "Measured twice, said %, and hit once.",
  ],
  dustpanic: [
    "The Dustpanic has been emptied.",
    "% bit the dust, and the dust had it coming.",
    "It only ever wanted to be hung up by its handle.",
  ],
  eavesdropper: [
    "The Eavesdropper has heard enough.",
    "It heard that coming. It heard everything coming.",
    "It hung on every word, and then let go.",
  ],
  vespergilt: [
    "The Vespergilt has been cashed in.",
    "It had hunted gold for four hundred years. % found it in one.",
    "The hunter was hunted, and turned out to be worth it.",
  ],
}
