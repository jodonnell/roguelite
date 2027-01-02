import type { FoeName } from "@/src/sim/foes"
import { champions } from "@/src/sim/champions"
import { HAIL, HAIL_STEPS } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { ALL, type FoeGlass } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { disc } from "../foes/pieces"
import type { Painted, Stroke } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { overshoot } from "../pose"

/*
 * A champion is the glass of its kind, cut larger and from other colors, with a
 * crown and whatever else shows its rank. Poses for its trick are called "windup
 * trick" and so on: where there are none, those of its kind do.
 */

type Poses = FoeGlass["poses"]
type Dress = Readonly<{
  /** What it is cut like, if not like its kind. */
  from?: FoeGlass
  /** What a color of its kind has become. */
  colors: Readonly<Record<string, string>>
  /** What it has besides, or instead of a part with the same name. */
  parts: FoeGlass["parts"]
  /** These go on top of the poses of its kind, part by part. */
  poses?: Poses
  /** The part that it lifts to greet the hero. */
  crown: string
  /** How large it is drawn, if not quite as much larger as it is. */
  fits?: number
  /** What it is seen to do, if that isn't the name of its attack. */
  acts?: FoeGlass["acts"]
  /** What moves all the time, if not as with its kind. */
  stirs?: FoeGlass["stirs"]
  /** The light that it throws, if not that of its kind. */
  glow?: FoeGlass["glow"]
  splinters: readonly string[]
}>

/** Its shadow, its light and its brushwork have other colors as well. */
const repaint = (
  { deep, high, strokes, ...painted }: Painted,
  colors: Dress["colors"],
): Painted => ({
  ...painted,
  deep: deep && (colors[deep] ?? deep),
  high: high && (colors[high] ?? high),
  strokes: strokes?.map((stroke) => ({
    ...stroke,
    paint: (colors[stroke.paint] as Stroke["paint"]) ?? stroke.paint,
  })),
})

export const recolor = (
  glass: Glass | undefined,
  colors: Dress["colors"],
): Glass | undefined =>
  glass?.map(({ painted, ...shape }) => ({
    ...shape,
    colors: shape.colors.map((color) => colors[color] ?? color),
    ...(painted && { painted: repaint(painted, colors) }),
  }))

/** It bows, and holds its crown high over its head. */
const hailing = (crown: string): Poses => ({
  "idle hail": {
    pose: {
      [ALL]: { turn: 0.09, tall: -0.05, wide: 0.03 },
      [crown]: { y: -25, turn: 0.3 },
    },
    steps: 14,
    ease: overshoot,
  },
})

/** The poses of its kind, with more in them. */
const mergePoses = (plain: Poses, more: Poses): Poses =>
  Object.fromEntries(
    [...new Set([...Object.keys(plain), ...Object.keys(more)])].map((name) => {
      const [mood] = name.split(" ")
      // A pose for the trick has all that the mood has without it.
      const from = plain[name] ?? plain[mood]
      const extra = more[name] ?? more[mood]
      return [
        name,
        {
          ...from,
          ...extra,
          pose: { ...from.pose, ...extra?.pose },
          // What it holds otherwise stays so until the end of the mood, unless it has
          // somewhere else to go from there.
          ...(from.next &&
            !extra?.next && {
              next: from.next.map((one) => ({
                ...one,
                pose: { ...one.pose, ...extra?.pose },
              })),
            }),
        },
      ]
    }),
  )

const dressUp = (
  kind: FoeName,
  {
    from,
    colors,
    parts,
    poses = {},
    crown,
    fits = 1,
    acts,
    stirs,
    glow,
    splinters,
  }: Dress,
): FoeGlass => {
  const plain = from ?? foeGlasses[kind]
  const recolored = Object.fromEntries(
    Object.entries(plain.parts).map(([name, { glass, looks, ...part }]) => [
      name,
      {
        ...part,
        ...(glass && { glass: recolor(glass, colors) }),
        ...(looks && {
          looks: Object.fromEntries(
            Object.entries(looks).map(([look, one]) => [
              look,
              recolor(one, colors) ?? [],
            ]),
          ),
        }),
      },
    ]),
  )
  return {
    ...plain,
    // It has more weight, and stands firmer.
    gives: 0.6 * (plain.gives ?? 1),
    scale: (plain.scale ?? 0.7) * (champions[kind]?.size ?? 1) * fits,
    parts: { ...recolored, ...parts },
    poses: mergePoses(plain.poses, { ...hailing(crown), ...poses }),
    acts: acts ?? plain.acts,
    stirs: stirs ?? plain.stirs,
    glow: glow ?? plain.glow,
    splinters,
  }
}

type Worn = Dress &
  Readonly<{
    /** These have nothing to do with what its kind does, and say how they go on. */
    own?: Poses
    /** What is thrown up of it at the end, if that isn't the glass of its crown. */
    prize?: Glass
  }>

export const dress = (
  kind: FoeName,
  { own, prize, ...more }: Worn,
): FoeGlass => {
  const glass = dressUp(kind, more)
  const crown = glass.parts[more.crown]
  return {
    ...glass,
    crown: prize ?? crown.glass ?? crown.looks?.idle,
    // That is thrown up as it falls, and nothing else is made of it.
    parts: { ...glass.parts, [more.crown]: { ...crown, isLost: true } },
    poses: { ...glass.poses, ...own },
  }
}

export const GOLD = "#ffcf4a"
export const DARK_GOLD = "#e39a35"
export const PEARL = "#fff6dc"

/** For how long it has greeted the hero now, or nothing if it doesn't. */
export const hailedFor = ({ reign, attack }: Foe): number | null =>
  reign && attack === HAIL ? HAIL_STEPS - reign.hails : null

/** How gold is painted, with whatever is engraved in it. */
export const gilded = (strokes: readonly Stroke[] = []): Painted => ({
  deep: "#8a3a3c",
  high: "#fff2a8",
  round: 9,
  strokes,
})

export const gem = (x: number, y: number, r: number, color: string): Shape =>
  disc(x, y, r, r, color, {
    light: 1.4,
    outer: 3,
    painted: { high: "#fffbe8", round: r },
  })

/** A crown with so many points that stands on 0, 0. */
export const coronet = (
  wide: number,
  high: number,
  tips: number,
  color: string,
): Glass => {
  const half = wide / 2
  const flare = half * 1.22
  const zigzag = Array.from({ length: tips * 2 - 1 }, (_, i) => {
    const part = i / (tips * 2 - 2)
    const x = (part * 2 - 1) * (i % 2 ? half * 1.05 : flare)
    return [x, i % 2 ? -high * 0.55 : -high]
  })
  return [
    {
      points: [-half, 0, ...zigzag.flat(), half, 0],
      colors: [GOLD],
      isSharp: true,
      light: 1.15,
      outer: 5,
      painted: gilded(),
    },
    ...zigzag
      .filter((_, i) => i % 2 === 0)
      .map(([x, y]) => gem(x, y * 0.74, 7, PEARL)),
    gem(0, -high * 0.24, 6.5, color),
  ]
}
