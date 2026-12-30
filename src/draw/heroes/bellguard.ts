import { drawPerson, type HeroLook, INK } from "../look"

export const bellguard: HeroLook = {
  trail: "#ffe2a0",
  body(g, paint) {
    drawPerson(g, paint, "#8c3b3b")
    // The bell, down to the eyes.
    g.moveTo(-44, -98)
      .quadraticCurveTo(-30, -108, -28, -130)
      .quadraticCurveTo(2, -166, 32, -130)
      .quadraticCurveTo(34, -108, 48, -98)
      .closePath()
      .fill(paint("#d19a3f"))
      .stroke({ color: paint(INK), width: 5, join: "round" })
    g.circle(2, -152, 7).fill(paint("#8a5f22"))
  },
  weapon(g, paint) {
    g.poly([10, -12, 118, -10, 142, 0, 118, 10, 10, 12])
      .fill(paint("#dfe6ec"))
      .stroke({ color: paint(INK), width: 5, join: "round" })
    g.roundRect(4, -24, 10, 48, 4).fill(paint("#d19a3f"))
    g.roundRect(-20, -6, 26, 12, 4).fill(paint(INK))
  },
}
