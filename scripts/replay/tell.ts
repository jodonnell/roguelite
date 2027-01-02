import { createPlayer } from "@/src/session/replay/play"
import { fromPlain } from "@/src/session/replay/plain"
import type { PageNote, Replay } from "@/src/session/replay/replay"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { watchFights } from "./fights"
import { watchRooms } from "./rooms"
import { createPen, type Moment, type Story, type Visit } from "./story"
import { watchThings } from "./things"
import { watchWays } from "./ways"
import { clock, seconds, tally, times } from "./words"

const MOMENTS = 10
/** So many of the same kind at most, or ten hits would be all that is told. */
const OF_A_KIND = 3
/** Moments nearer to each other than this are one. */
const APART = 90

const pageLine = ({ page, steps, chose, bought, gold, refused }: PageNote) =>
  [
    `${page} for ${seconds(steps)}`,
    ...(chose && chose !== "go" ? [`chose ${chose}`] : []),
    ...(bought ? [`changed ${bought.join(", ")}`] : []),
    ...(gold ? [`gold ${gold[0]} -> ${gold[1]}`] : []),
    ...(refused ? [`${times(refused, "time")} refused`] : []),
  ].join("; ")

const visitLines = (visit: Visit): string[] => {
  const { part, template, before, from, to, foes, felled, lost, useless } =
    visit
  const name = `${parts.length > 1 ? `part ${part + 1}, ` : ""}${template}`
  const again = before > 0 ? ` (again, visit ${before + 1})` : ""
  const health = `health ${Math.round(visit.healthIn)} -> ${Math.round(visit.healthOut)} of ${Math.round(visit.healthMost)}`
  const gold = visit.goldOut - visit.goldIn
  const isFight = visit.swings > 0 || visit.hurts > 0 || felled.length > 0
  const aside = [
    health,
    ...(gold ? [`gold ${gold > 0 ? "+" : ""}${gold}`] : []),
    ...(foes.length > 0 ? [`foes: ${tally(foes)}`] : []),
  ].join("; ")
  const fight = [
    ...(felled.length > 0 ? [`felled ${tally(felled)}`] : []),
    `${times(visit.hits, "hit")} dealt`,
    `${visit.misses} of ${times(visit.swings, "swing")} missed a foe that was near`,
    ...(visit.clangs > 0 ? [`${visit.clangs} met a guard`] : []),
    `dodged ${times(visit.dodged, "attack")}, hit by ${visit.hurts} (-${lost})`,
    ...(visit.dashes > 0
      ? [times(visit.dashes, "dash").replace(/dashs$/, "dashes")]
      : []),
  ].join("; ")
  const idle = [...useless]
    .filter(([, count]) => count >= 3)
    .map(([key, count]) => `"${key}" ${count} times`)
  return [
    `${clock(from)}  step ${from}  ${name}${again}, ${seconds(to - from)}: ${aside}`,
    ...(isFight ? [`        ${fight}`] : []),
    ...visit.lines
      .toSorted((a, b) => a.step - b.step)
      .map(({ step, text }) => `        ${step}: ${text}`),
    ...(idle.length > 0
      ? [`        pressed for nothing: ${idle.join(", ")}`]
      : []),
  ]
}

const bestMoments = (all: readonly Moment[]): Moment[] => {
  const chosen: Moment[] = []
  for (const moment of all.toSorted((a, b) => b.worth - a.worth)) {
    if (chosen.length === MOMENTS) break
    const alike = chosen.filter(({ kind }) => kind === moment.kind)
    const isNear = chosen.some(
      ({ step }) => Math.abs(step - moment.step) < APART,
    )
    if (alike.length < OF_A_KIND && !isNear) chosen.push(moment)
  }
  return chosen
}

const threatLines = ({ threats }: Story) =>
  [...threats]
    .filter(([, { hit, came }]) => hit > 0 || came >= 3)
    .toSorted(([, a], [, b]) => b.lost - a.lost || b.came - a.came)
    .slice(0, 12)
    .map(([name, { came, hit, lost }]) => {
      const often = came > 0 ? `came near ${times(came, "time")}, ` : ""
      return `  ${name}: ${often}hit ${times(hit, "time")}, took ${lost}`
    })

/** A debug run is nobody's own: what was chosen for it is told first. */
const debugLines = ({ debug }: Replay): string[] => {
  if (!debug) return []
  const { place, strength, hero, cannotFall } = debug
  const safe = cannotFall ? ", and can't die" : ""
  return [`A DEBUG RUN: to ${place}, strength "${strength}", ${hero}${safe}.`]
}

const startLines = (replay: Replay, run: Run): string[] => {
  const { heir, stats, levels, candles, weapon, gear, gone, part, spell } = run
  const bought = Object.entries(levels).filter(([, level]) => level)
  const worn = Object.values(gear.worn).map(
    ({ piece, tier }) => `${piece} ${tier}`,
  )
  const help = replay.changes.flatMap(([step, { help }]) =>
    help
      ? [
          `from step ${step} hits take x${help.harm}, foes are x${help.pace} as fast`,
        ]
      : [],
  )
  return [
    `Hero: ${heir.hero} (${heir.quirk}), with ${weapon ?? "its own weapon"}, ${Math.round(run.hero.health)} of ${Math.round(stats.health)} health. ` +
      `${times(gone, "heir")} went before${replay.day ? `; the castle of the day ${replay.day}` : ""}.`,
    ...debugLines(replay),
    ...("run" in replay.start
      ? [`It goes on from a run that was kept, in part ${part + 1}.`]
      : []),
    ...(bought.length > 0
      ? [
          `Upgrades: ${bought.map(([name, level]) => `${name} ${level}`).join(", ")}.`,
        ]
      : []),
    ...(worn.length > 0 ? [`Wears: ${worn.join(", ")}.`] : []),
    ...(candles.lit.length > 0 ? [`Candles: ${candles.lit.join(", ")}.`] : []),
    ...(spell ? [`Spell: ${spell.name}.`] : []),
    ...(help.length > 0 ? [`Help in the settings: ${help.join("; ")}.`] : []),
  ]
}

/** How a run is called in a line of a list. */
const headOf = (replay: Replay, number: number): string => {
  const { at, length, result } = replay
  const { hero, ending, felledBy, part, rooms, gold } = result
  const end = ending
    ? ending === "fallen"
      ? `fell to ${felledBy ?? "something"}`
      : { won: "won", home: "went home" }[ending]
    : "broken off"
  return `${replay.debug ? "Debug run" : "Run"} ${number}: ${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC, ${hero}, ${clock(length)}, ${times(rooms, "room")}, to part ${part + 1}, ${gold} gold, ${end}`
}

/** What happened in a run, for somebody who wasn't there. */
export const tell = (replay: Replay, number = 1): string => {
  const pen = createPen()
  const player = createPlayer(replay)
  const first = player.run
  const head = startLines(replay, first)
  const watchers = [
    watchRooms(pen),
    watchWays(pen),
    watchFights(pen),
    watchThings(pen),
  ]
  let isOn = true
  while (isOn && player.strayed === null) {
    for (const { before } of watchers) before?.(player)
    isOn = player.play((run) => {
      if (player.strayed !== null) return
      for (const { after } of watchers) after(run, player.step)
    })
  }
  for (const { end } of watchers) end?.(player.run, player.step)

  const { story } = pen
  for (const [step, steps] of replay.pauses) {
    if (steps > 60 && step <= player.step) {
      pen.tell(step, `paused for ${seconds(steps)}`)
    }
  }
  const moments = bestMoments(story.moments)
  const sum = (of: (visit: Visit) => number) =>
    story.visits.reduce((all, visit) => all + of(visit), 0)
  const strayed =
    player.strayed === null
      ? []
      : [
          "",
          `IT GOES ASTRAY by step ${player.strayed}: the rules aren't those that it was played with.`,
          `All is told only up to there, and the last ${replay.sumEvery} steps of that may be wrong too.`,
        ]
  return [
    headOf(replay, number),
    ...strayed,
    "",
    ...head,
    ...(replay.before.length > 0
      ? [
          "",
          "Pages before it:",
          ...replay.before.map((page) => `  ${pageLine(page)}`),
        ]
      : []),
    "",
    "What happened (time, step, room; places are in cells from the left top of a room):",
    ...story.visits.flatMap(visitLines),
    ...(replay.after.length > 0
      ? [
          "",
          "Pages after it:",
          ...replay.after.map((page) => `  ${pageLine(page)}`),
        ]
      : []),
    "",
    `In all: ${times(story.visits.length, "stay")} in rooms, ${times(
      sum(({ felled }) => felled.length),
      "foe",
    )} felled, ` +
      `${times(
        sum(({ hits }) => hits),
        "hit",
      )} dealt, ${sum(({ misses }) => misses)} of ${sum(({ swings }) => swings)} swings missed a foe that was near, ` +
      `${times(
        sum(({ dodged }) => dodged),
        "attack",
      )} dodged, hit ${times(
        sum(({ hurts }) => hurts),
        "time",
      )} for ${sum(({ lost }) => lost)} health.`,
    ...(story.threats.size > 0
      ? ["", "What was dangerous:", ...threatLines(story)]
      : []),
    ...(story.left.length > 0
      ? ["", "Left behind:", ...story.left.map(({ text }) => `  ${text}`)]
      : []),
    "",
    moments.length > 0
      ? `The ${moments.length} moments that are most worth a look, the best first:`
      : "No moment stands out.",
    ...moments.map(
      ({ step, text }, i) =>
        `${String(i + 1).padStart(2)}. step ${step} (${clock(step)}): ${text}`,
    ),
  ].join("\n")
}

/** Several runs side by side. */
export const table = (runs: readonly Replay[]): string => {
  const rows = runs.map(({ at, version, length, result, start, debug }, i) => {
    const { hero, quirk, ending, part, rooms, gold, felledBy } = result
    const options =
      "options" in start ? fromPlain<{ gone?: number }>(start.options) : null
    return {
      run: i + 1,
      when: new Date(at).toISOString().slice(0, 16).replace("T", " "),
      version: version.slice(0, 7) + (version.endsWith("+") ? "+" : ""),
      heir: options?.gone === undefined ? "?" : options.gone + 1,
      hero: `${hero} (${quirk})`,
      took: clock(length),
      part: part + 1,
      rooms,
      gold,
      end: ending ?? "broken off",
      "felled by": felledBy ?? "",
      debug: debug ? `${debug.place}, ${debug.strength}` : "",
    }
  })
  const heads = Object.keys(rows[0]) as (keyof (typeof rows)[number])[]
  const wide = heads.map((head) =>
    Math.max(head.length, ...rows.map((row) => String(row[head]).length)),
  )
  const line = (cells: readonly unknown[]) =>
    cells
      .map((cell, i) => String(cell).padEnd(wide[i]))
      .join("  ")
      .trimEnd()
  return [
    line(heads),
    line(wide.map((count) => "-".repeat(count))),
    ...rows.map((row) => line(heads.map((head) => row[head]))),
  ].join("\n")
}
