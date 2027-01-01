import { firstName } from "@/src/draw/firstName"
import { lordName } from "@/src/draw/revenge/names"
import { type FoeName, foes } from "@/src/sim/foes"
import { LAST_PART, parts } from "@/src/sim/parts"
import type { Sworn, Vow } from "@/src/sim/promises/vow"
import { isLord } from "@/src/sim/revenge/attacks"

/*
 * All that is said of a promise. Who makes it says it in eight words at most, and nobody
 * is ever blamed for one that wasn't kept.
 */

/** What one calls a foe in the middle of a sentence. */
const foeName = (foe: FoeName): string => {
  if (isLord(foe)) return lordName(foe)
  const { name } = foes[foe]
  return name.includes(" ") ? name : `the ${name}`
}
const capital = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`
const isLast = (part: number) => part > LAST_PART

/** What a ringer says as it steps forward. */
export const promiseOf = (vow: Vow): string => {
  switch (vow.kind) {
    case "hat":
      return `I'll fetch ${firstName(vow.of.name)}'s hat.`
    case "score":
      return `I'll beat ${foeName(vow.foe)} for ${firstName(vow.of.name)}.`
    case "gold":
      return `I'll bring home ${vow.gold} gold.`
    case "first":
      return isLast(vow.part)
        ? "I'll quiet the bell for good."
        : `I'll be the first ${parts[vow.part].where}.`
  }
}

/** What one has to know to do it, in one line. */
export const howOf = (vow: Vow): string => {
  switch (vow.kind) {
    case "hat":
      return `It lies ${parts[vow.part].where}`
    case "score":
      return `It wears the hat, ${parts[vow.part].where}`
    case "gold":
      return "And get out alive with it"
    case "first":
      return isLast(vow.part)
        ? "Beat the last boss of all"
        : "Beat the boss in the way"
  }
}

/** The same in the corner of the screen, while it is played. */
export const signOf = ({ vow, hasEnough }: Sworn, gold: number): string => {
  switch (vow.kind) {
    case "hat":
      return `Find ${firstName(vow.of.name)}'s hat`
    case "score":
      return `Beat ${foeName(vow.foe)}`
    case "gold":
      return hasEnough ? "Now get home" : `${gold} of ${vow.gold} gold`
    case "first":
      return isLast(vow.part)
        ? "Quiet the bell"
        : `Be first ${parts[vow.part].where}`
  }
}

/** What is read over the hero as it is kept. */
export const keptOf = (vow: Vow): string => {
  switch (vow.kind) {
    case "hat":
      return `${firstName(vow.of.name)}'s hat!`
    case "score":
      return `For ${firstName(vow.of.name)}!`
    case "gold":
      return `${vow.gold} gold, as promised!`
    case "first":
      return isLast(vow.part)
        ? "The bell is quiet!"
        : `First ${parts[vow.part].where}!`
  }
}

/** One line on the page after the run. */
export const wordOf = ({ vow, isKept }: Sworn): string => {
  switch (vow.kind) {
    case "hat": {
      const hat = `${firstName(vow.of.name)}'s hat`
      return isKept
        ? `Word kept: ${hat} is home`
        : `${hat} is still ${parts[vow.part].where}`
    }
    case "score": {
      const [foe, of] = [foeName(vow.foe), firstName(vow.of.name)]
      return isKept
        ? `Word kept: ${foe} is beaten, for ${of}`
        : `${capital(foe)} still has ${of}'s hat`
    }
    case "gold":
      return isKept
        ? `Word kept: ${vow.gold} gold, and alive`
        : `${vow.gold} gold will have to wait`
    case "first":
      if (isLast(vow.part))
        return isKept ? "Word kept: the bell is quiet" : "The bell still rings"
      return isKept
        ? `Word kept: first ${parts[vow.part].where}`
        : `Nobody has been ${parts[vow.part].where} yet`
  }
}
