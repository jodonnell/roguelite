import type { Hands } from "../page"
import { createTitlePage } from "../title"
import type { PictureName, TitleName } from "./asked"
import { bell } from "./bell"
import { climb } from "./climb"
import { grin } from "./grin"
import { createPictureTitle, type PictureTitle } from "./picture"

const PICTURES: Readonly<Record<PictureName, PictureTitle>> = {
  titleBell: bell,
  titleClimb: climb,
  titleGrin: grin,
}

export const createTitle = (hands: Hands, name: TitleName) =>
  name === "title"
    ? createTitlePage(hands)
    : createPictureTitle(hands, name, PICTURES[name])
