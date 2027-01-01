import { birthday } from "./birthday"
import { brassBand } from "./brassBand"
import { clockwork } from "./clockwork"
import { exaggerates } from "./exaggerates"
import { featherlight } from "./featherlight"
import { giantSteps } from "./giantSteps"
import { goodNapper } from "./goodNapper"
import { goose } from "./goose"
import { chairwoman } from "./chairwoman"
import { greenFingers } from "./greenFingers"
import { hatLover } from "./hatLover"
import { hearsWaltz } from "./hearsWaltz"
import { hiccups } from "./hiccups"
import { holeInPocket } from "./holeInPocket"
import { jarTalker } from "./jarTalker"
import { knocksFirst } from "./knocksFirst"
import { lateShadow } from "./lateShadow"
import { magnetic } from "./magnetic"
import { mightySneeze } from "./mightySneeze"
import { mothFriend } from "./mothFriend"
import { neverRinsed } from "./neverRinsed"
import { neverUnpacked } from "./neverUnpacked"
import { onStage } from "./onStage"
import { ownCloud } from "./ownCloud"
import type { Quirk } from "./quirk"
import { springHeels } from "./springHeels"
import { storyteller } from "./storyteller"
import { wellMannered } from "./wellMannered"

/** Every quirk that a ringer can have. */
export const quirks = {
  // First the one that changes nothing in the rules.
  storyteller,
  exaggerates,
  featherlight,
  goodNapper,
  goose,
  chairwoman,
  greenFingers,
  hatLover,
  hearsWaltz,
  hiccups,
  holeInPocket,
  jarTalker,
  knocksFirst,
  lateShadow,
  magnetic,
  mightySneeze,
  mothFriend,
  onStage,
  ownCloud,
  springHeels,
  clockwork,
  wellMannered,
  brassBand,
  neverRinsed,
  giantSteps,
  birthday,
  neverUnpacked,
} satisfies Record<string, Quirk>

export type QuirkName = keyof typeof quirks

/** What a ringer has that quirks come from. */
type Odd = Readonly<{ quirk: QuirkName; second?: QuirkName }>

const namesOf = ({ quirk, second }: Odd): QuirkName[] =>
  second ? [quirk, second] : [quirk]

export const quirksOf = (ringer: Odd): Quirk[] =>
  namesOf(ringer).map((name) => quirks[name])

export const hasQuirk = (ringer: Odd, name: QuirkName): boolean =>
  namesOf(ringer).includes(name)
