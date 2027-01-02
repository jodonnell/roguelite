import { belowFilms } from "./belowStairs"
import { alphabiteFilms } from "./alphabite"
import { anglerFilms } from "./angler"
import { armsFilms } from "./arms"
import { bargainScenes } from "./bargains"
import { battledoreFilms } from "./battledore"
import { beekeeperFilms } from "./beekeeper"
import { belfryFilms } from "./belfry"
import { bellFilms } from "./bellguard"
import { biterFilms } from "./biter"
import { swooperFilms } from "./swoopers"
import { blueprintScenes } from "./blueprints"
import { bridegoneFilms } from "./bridegone"
import { butlerflyFilms } from "./butlerfly"
import { buttressFilms } from "./buttress"
import { candleFilms } from "./candles"
import { championFilms } from "./champions"
import { clearFloorFilms } from "./clearFloor"
import { clearedFilms } from "./clearing"
import { crownedFilms } from "./crowned"
import { crowdFilms } from "./crowds"
import { crowdUnderRoofFilms } from "./crowdUnderRoof"
import { dandelordFilms } from "./dandelord"
import { crumbailiffFilms } from "./crumbailiff"
import { dangerFilms } from "./dangers"
import { dingleFilms } from "./dingle"
import { doorwardFights } from "./doorward"
import { doorwardFilms } from "./doorwardDoors"
import { duetFilms } from "./duet"
import { eavesdropperFilms } from "./eavesdropper"
import { entranceFilms } from "./entrance"
import { fallFilms } from "./falls"
import { farFeathers } from "./farFeathers"
import { farFilms } from "./farShots"
import { fightScenes } from "./fights"
import { fullFights } from "./full"
import { firstHourFilms } from "./firstHour"
import { feelFilms } from "./feel"
import { witchScenes } from "./foxglove"
import { gavelkindFilms } from "./gavelkind"
import { gearFilms } from "./gear"
import { grandmotherFilms } from "./grandmother"
import { hallFilms } from "./halls"
import { harmFilms } from "./harm"
import { hatboaFilms } from "./hatboa"
import { heapFilms } from "./heaps"
import { heightsFilms } from "./heights"
import { highFilms } from "./high"
import { hoardFilms } from "./hoard"
import { homewardFilms } from "./homeward"
import { horseFilms } from "./horseFinds"
import { dowagerFilms } from "./eiderdowager"
import { hundredwightFilms } from "./hundredwight"
import { hunterFilms } from "./hunter"
import { hushpuppetFilms } from "./hushpuppet"
import { inglecrookFilms } from "./inglecrook"
import { insomniarchFilms } from "./insomniarch"
import { belowStairs } from "./kitchen"
import { leadFilms } from "./lead"
import { leafletFilms } from "./leaflet"
import { lifeFilms } from "./life"
import { lightFilms } from "./light"
import { lonesoleFilms } from "./lonesole"
import { lookFourFilms } from "./lookFour"
import { looseEnds } from "./looseEnds"
import { lordDoorFilms } from "./lordDoors"
import { lordIdeaFilms } from "./lordIdeas"
import { lordFilms } from "./lords"
import { lowSecretScenes } from "./lowSecrets"
import { luckyFilms } from "./luckyOne"
import { lumbagoFilms } from "./lumbago"
import { magpieFilms } from "./magpie"
import { meetFilms } from "./meets"
import { mendFilms } from "./mends"
import { millerScenes } from "./miller"
import { moonbobFilms } from "./moonbob"
import { moveFilms } from "./moves"
import { nobodyFilms } from "./nobody"
import { notarantulaFilms } from "./notarantula"
import { omnibusFilms } from "./omnibus"
import { openFilms } from "./open"
import { paceFilms } from "./pace"
import { crowdFiveFilms } from "./crowdFive"
import { lookFiveFilms } from "./lookFive"
import { partFiveFilms } from "./partFive"
import { partFoeFilms } from "./partFoes"
import { partOneFilms } from "./partOne"
import { overdueFilms } from "./overdue"
import { fortywinkFilms } from "./fortywink"
import { pewterFilms } from "./pewter"
import { puddlewickFilms } from "./puddlewick"
import { rubricFilms } from "./rubric"
import { lastOnes } from "./lastOne"
import { quietFights } from "./quietFights"
import { quietFloorFilms } from "./quietFloor"
import { quirkScenes } from "./quirks"
import { realGameFilms } from "./realGame"
import { revengeFilms } from "./revenge"
import { roofRoomFilms } from "./roofRooms"
import { roofFilms } from "./roofs"
import { signFilms } from "./signs"
import { shooterFilms } from "./shooters"
import { shotFilms } from "./shots"
import { skylurkFilms } from "./skylurk"
import { sloshpotFilms } from "./sloshpot"
import { sockFilms } from "./sock"
import { slipsmithFilms } from "./slipsmith"
import { spellFilms } from "./spells"
import type { Scene } from "./stage"
import { stenotaphFilms } from "./stenotaph"
import { tallboyarFilms } from "./tallboyar"
import { thornScenes } from "./thorns"
import { tollcrabFilms } from "./tollcrabAgain"
import { touchFilms } from "./touch"
import { trebleFilms } from "./treble"
import { thingFilms } from "./things"
import { trapRoomFilms } from "./trapRooms"
import { treeFilms } from "./tree"
import { answerFilms } from "./twoAnswers"
import { tapewyrmFilms } from "./tapewyrm"
import { underRoofFilms } from "./underRoof"
import { visitorFilms } from "./visitors"
import { warhorseFilms } from "./warhorse"
import { warningFilms } from "./warnings"
import { wayBackFilms } from "./wayBack"
import { weightFilms } from "./weight"
import { yolkelFilms } from "./yolkel"

/** What is in them is told where they are made. */
export type { Scene }

/*
 * All films by their names. Each kind has a file of its own here, and one line in this
 * list: `stage.ts` has what they begin with.
 */
export const scenes: Readonly<Record<string, () => Scene>> = {
  ...alphabiteFilms,
  ...anglerFilms,
  ...answerFilms,
  ...bargainScenes,
  ...beekeeperFilms,
  ...belfryFilms,
  ...belowStairs,
  ...inglecrookFilms,
  ...blueprintScenes,
  ...bridegoneFilms,
  ...butlerflyFilms,
  ...buttressFilms,
  ...candleFilms,
  ...championFilms,
  ...clearFloorFilms,
  ...clearedFilms,
  ...crownedFilms,
  ...crowdFilms,
  ...crowdUnderRoofFilms,
  ...dandelordFilms,
  ...dangerFilms,
  ...dingleFilms,
  ...doorwardFights,
  ...doorwardFilms,
  ...duetFilms,
  ...eavesdropperFilms,
  ...entranceFilms,
  ...crumbailiffFilms,
  ...fallFilms,
  ...farFeathers,
  ...farFilms,
  ...fightScenes,
  ...fullFights,
  ...armsFilms,
  ...bellFilms,
  ...lumbagoFilms,
  ...magpieFilms,
  ...tapewyrmFilms,
  ...underRoofFilms,
  ...firstHourFilms,
  ...gavelkindFilms,
  ...gearFilms,
  ...grandmotherFilms,
  ...hallFilms,
  ...harmFilms,
  ...hatboaFilms,
  ...heapFilms,
  ...heightsFilms,
  ...belowFilms,
  ...highFilms,
  ...hoardFilms,
  ...homewardFilms,
  ...horseFilms,
  ...dowagerFilms,
  ...hundredwightFilms,
  ...hunterFilms,
  ...hushpuppetFilms,
  ...insomniarchFilms,
  ...leadFilms,
  ...leafletFilms,
  ...lifeFilms,
  ...lightFilms,
  ...lonesoleFilms,
  ...looseEnds,
  ...lordDoorFilms,
  ...lordFilms,
  ...lordIdeaFilms,
  ...lowSecretScenes,
  ...luckyFilms,
  ...meetFilms,
  ...mendFilms,
  ...millerScenes,
  ...lookFourFilms,
  ...moonbobFilms,
  ...moveFilms,
  ...nobodyFilms,
  ...notarantulaFilms,
  ...omnibusFilms,
  ...openFilms,
  ...paceFilms,
  ...crowdFiveFilms,
  ...lookFiveFilms,
  ...partFiveFilms,
  ...partFoeFilms,
  ...partOneFilms,
  ...overdueFilms,
  ...fortywinkFilms,
  ...biterFilms,
  ...swooperFilms,
  ...pewterFilms,
  ...puddlewickFilms,
  ...lastOnes,
  ...quietFights,
  ...quietFloorFilms,
  ...quirkScenes,
  ...realGameFilms,
  ...revengeFilms,
  ...roofFilms,
  ...sockFilms,
  ...roofRoomFilms,
  ...rubricFilms,
  ...signFilms,
  ...shotFilms,
  ...skylurkFilms,
  ...sloshpotFilms,
  ...slipsmithFilms,
  ...battledoreFilms,
  ...shooterFilms,
  ...spellFilms,
  ...stenotaphFilms,
  ...tallboyarFilms,
  ...thornScenes,
  ...tollcrabFilms,
  ...touchFilms,
  ...thingFilms,
  ...trapRoomFilms,
  ...trebleFilms,
  ...treeFilms,
  ...visitorFilms,
  ...warhorseFilms,
  ...warningFilms,
  ...wayBackFilms,
  ...feelFilms,
  ...weightFilms,
  ...yolkelFilms,
  ...witchScenes,
}
