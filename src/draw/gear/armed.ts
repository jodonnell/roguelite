import type { Cut } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { weaponLooks } from "@/src/draw/weapons"
import type { WeaponName } from "@/src/sim/weapons"

/*
 * A weapon as it is drawn on paper and hangs on a wall: small enough for where a piece of
 * gear would be, and with its tip up, so that a long one has room.
 */

/** So far each way from 0, 0, as all pieces are. */
const WIDE = 78
const TURN = -Math.PI / 4

const turned = (glass: Glass, by: number) => {
  const [cos, sin] = [Math.cos(by), Math.sin(by)]
  return glass.map(({ points }) =>
    points.map((value, i) => {
      const isDown = i % 2 === 1
      const other = points[isDown ? i - 1 : i + 1]
      return isDown ? other * sin + value * cos : value * cos - other * sin
    }),
  )
}

/** Any glass, turned and scaled so that it fits into a square around 0, 0. */
const fitted = (glass: Glass, wide = WIDE, by = TURN): Glass => {
  const all = turned(glass, by)
  const endsOf = (from: number) => {
    const some = all.flatMap((points) =>
      points.filter((_, i) => i % 2 === from),
    )
    return [Math.min(...some), Math.max(...some)] as const
  }
  const [left, right] = endsOf(0)
  const [top, bottom] = endsOf(1)
  const size = (wide * 2) / Math.max(right - left, bottom - top)
  const [x, y] = [(left + right) / 2, (top + bottom) / 2]
  const [cos, sin] = [Math.cos(-by), Math.sin(-by)]
  return glass.map(({ cut, ...shape }, i) => {
    const moved: Cut | undefined =
      cut &&
      ((atX, atY) => {
        const [awayX, awayY] = [atX / size + x, atY / size + y]
        return cut(awayX * cos - awayY * sin, awayX * sin + awayY * cos)
      })
    return {
      ...shape,
      painted: undefined,
      points: all[i].map((value, at) => (value - (at % 2 ? y : x)) * size),
      ...(moved && { cut: moved }),
    }
  })
}

const known = new Map<WeaponName, Glass>()

/** A weapon as it is on its blueprint. It is the same one each time. */
export const armOf = (name: WeaponName): Glass => {
  const glass = known.get(name) ?? fitted(weaponLooks[name].glass)
  known.set(name, glass)
  return glass
}
