import type { GameEvent } from "@/src/sim/events"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { Pen, Watcher } from "./story"
import { placeOf, seconds, secondsIn, tally } from "./words"

/* What was found, bought, said and left behind. */

const signed = (value: number) => `${value > 0 ? "+" : ""}${Math.round(value)}`

/** What may have given health in a step, each with the words that it has for it. */
const giversIn = ({ events, ringer }: Run): string[] =>
  events.flatMap((event) => {
    switch (event.type) {
      case "upgrade":
        return [`the upgrade ${event.upgrade}`]
      case "find":
        return [`the find ${event.find}`]
      case "candle":
        return [`the candle ${event.candle}`]
      case "power":
        return [`the set ${event.set}`]
      case "knack":
        return ["its knack"]
      case "craft":
        return ["its weapon"]
      case "helpedUp":
        return [`the quirk ${ringer.quirk}`]
      default:
        return []
    }
  })

/** What is told of an event, or null if it is nothing of this. */
const lineOf = (event: GameEvent): string | null => {
  switch (event.type) {
    case "folk":
      return event.gold || event.health
        ? `${event.folk} ${event.what}: ${signed(event.gold)} gold, ${signed(event.health)} health`
        : null
    case "tooDear":
      return "wanted something that was too dear"
    case "printTaken":
      return `took the blueprint ${"weapon" in event ? event.weapon : `${event.piece}, tier ${event.tier}`}`
    case "cake":
      return `ate a cake, for ${Math.round(event.value)} health`
    case "secret":
      return `a secret ${event.what}: ${event.secret ?? "the great window"}`
    case "oddment":
      return `a small secret ${event.what}: ${event.secret}`
    case "lowSecret":
      return `found out the secret ${event.what}`
    case "deed":
      return `did the deed ${event.deed}`
    case "gatesShut":
      return "the gates came down, and more foes come"
    case "gatesOpened":
      return "the gates opened again"
    case "lordDoor":
      return `opened the great door to ${event.lord}${event.isKnown ? "" : ", for the first time"}`
    case "wayOpened":
      return "the way into the next part opened"
    case "fine":
      return `a foe took ${event.value} gold`
    case "quick":
      return `was paid ${event.gold} gold more for being quick`
    case "hunter":
      return ["comes", "flees", "beaten", "takes", "leaves"].includes(
        event.what,
      )
        ? `the hunter ${event.what}${event.gold ? `, with ${event.gold} gold` : ""}`
        : null
    default:
      return null
  }
}
/** Those of them that are worth a look too, and how much. */
const WORTH: Partial<Record<GameEvent["type"], number>> = {
  secret: 4,
  oddment: 3,
  lowSecret: 4,
  lordDoor: 2.5,
}

/** What gives back less at once is not worth a line. */
const MUCH_HEALTH = 5
const LONG_CHOICE = secondsIn(15)

export const watchThings = (pen: Pen): Watcher => {
  let asked: { what: string; from: number; chosen: string } | null = null
  let spell: string | null = null
  let isRiding = false

  const askedOf = (run: Run) => {
    const { offer } = run.finds
    const { talk, guests } = run.folk
    if (offer) {
      const cards = offer.cards.join(", ")
      const what = `looked at ${offer.isShop ? "the seller's " : ""}cards (${cards})`
      return { what, chosen: "" }
    }
    if (!talk) return null
    const chosen = talk.choices[talk.chosen]?.word
    return {
      what: `talked to ${guests[talk.guest].name}`,
      chosen: chosen ? `, and last pointed at "${chosen}"` : "",
    }
  }
  const watchQuestions = (run: Run, step: number) => {
    const now = askedOf(run)
    if (asked && asked.what !== now?.what) {
      const long = step - asked.from
      const text = `${asked.what} for ${seconds(long)}${asked.chosen}`
      pen.tell(asked.from, text)
      if (long > LONG_CHOICE) pen.mark(asked.from, "long choice", 2.5, text)
      asked = null
    }
    if (now) asked = { from: asked?.from ?? step, ...now }
  }

  /** What still lies in a part, in the rooms that the hero has been in. */
  const lookBack = (run: Run, step: number) => {
    run.rooms.forEach((room, i) => {
      if (!room.isVisited) return
      const { template } = run.castle.rooms[i]
      const gold = room.loot
        .filter(({ look }) => look === "coin")
        .reduce((sum, { value }) => sum + value, 0)
      const cakes = room.loot.filter(({ look }) => look === "cake").length
      const jars = room.props.filter(({ kind }) => kind === "jar").length
      const chests = room.props.flatMap((prop) =>
        prop.kind === "jar" ? [] : [`${prop.kind} at ${placeOf(prop)}`],
      )
      const prints = run.gear.lying
        .filter((one) => one.room === i)
        .map(
          ({ item }) =>
            `blueprint ${"weapon" in item ? item.weapon : item.piece}`,
        )
      const spells = room.lecterns.flatMap(({ held }) =>
        held ? [`spell ${held.name}`] : [],
      )
      const guests = run.folk.guests
        .filter((guest) => guest.room === i && !guest.hasTold)
        .map(({ name }) => `${name}, who wasn't talked to`)
      const all = [
        ...(gold > 0 ? [`${gold} gold`] : []),
        ...(cakes > 0 ? [tally(Array(cakes).fill("cake"))] : []),
        ...chests,
        ...(jars > 2 ? [`${jars} jars`] : []),
        ...prints,
        ...spells,
        ...guests,
        ...(isWon(room)
          ? []
          : [
              `foes: ${tally(room.foes.map(({ kind }) => kind)) || "more would come"}`,
            ]),
      ]
      if (all.length === 0) return
      pen.story.left.push({
        step,
        text: `part ${run.part + 1}, ${template}: ${all.join("; ")}`,
      })
    })
    const unseen = run.rooms.filter(({ isVisited }) => !isVisited).length
    if (unseen > 0) {
      const text = `part ${run.part + 1}: ${unseen} of ${run.rooms.length} rooms were never seen`
      pen.story.left.push({ step, text })
    }
  }

  let now: Run | null = null
  let lastStep = 0
  let health = 0
  let gold = 0

  /** Health that came from elsewhere than a cake, above all right before the end. */
  const watchHealth = (run: Run, step: number) => {
    const types = run.events.map(({ type }) => type)
    if (types.includes("cake") || types.includes("hatch")) return
    const lost = run.events.reduce(
      (sum, event) => sum + (event.type === "heroHurt" ? event.damage : 0),
      0,
    )
    const left = Math.max(0, health - lost)
    const got = Math.round(run.hero.health - left)
    if (got < MUCH_HEALTH) return
    const by = [...new Set(giversIn(run))].join(" or ")
    const from = by ? ` from ${by}` : ""
    const text = `got ${got} health${from}`
    if (left > 0) pen.tell(step, text)
    else {
      pen.tell(step, `had fallen, but ${text} and went on`)
      pen.mark(step, "saved", 6, `Had fallen, but ${text} and went on`)
    }
  }
  return {
    before({ run, step }) {
      if (now && now !== run) lookBack(now, step)
      now = run
      health = run.hero.health
      gold = run.gold
    },
    after(run, step) {
      lastStep = step
      watchHealth(run, step)
      for (const event of run.events) {
        if (event.type === "gained") {
          const paid = gold - run.gold
          const price = paid > 0 ? `, for ${paid} gold` : ""
          pen.tell(step, `took the find ${event.find}${price}`)
        }
        const line = lineOf(event)
        if (!line) continue
        pen.tell(step, line)
        const worth = WORTH[event.type]
        if (worth) pen.mark(step, event.type, worth, line)
      }
      watchQuestions(run, step)
      const name = run.spell?.name ?? null
      if (name !== spell) {
        spell = name
        if (name) pen.tell(step, `holds the spell ${name}`)
      }
      const rides = run.homeward.ride !== null
      if (rides !== isRiding && !run.ending) {
        pen.tell(
          step,
          rides
            ? "got into the basket that goes home"
            : "left the basket again",
        )
      }
      isRiding = rides
    },
    end(run) {
      lookBack(run, lastStep)
    },
  }
}
