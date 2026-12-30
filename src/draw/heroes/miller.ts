import { drawPerson, type HeroLook, INK } from "../look"

export const miller: HeroLook = {
  trail: "#e8dcc8",
  body(g, paint) {
    drawPerson(g, paint, "#e6dcc3")
    g.ellipse(0, -44, 36, 30)
      .fill(paint("#e6dcc3"))
      .stroke({ color: paint(INK), width: 5 })
    // A floury cap, and a beard to match.
    g.ellipse(0, -124, 40, 19)
      .fill(paint("#ffffff"))
      .stroke({ color: paint(INK), width: 5 })
    g.ellipse(14, -70, 24, 14).fill(paint("#ffffff"))
  },
  weapon(g, paint) {
    g.roundRect(-20, -7, 110, 14, 5)
      .fill(paint("#80603f"))
      .stroke({ color: paint(INK), width: 4 })
    g.circle(110, 0, 42)
      .fill(paint("#a3a09a"))
      .stroke({ color: paint(INK), width: 6 })
    g.circle(110, 0, 10).fill(paint(INK))
  },
}
