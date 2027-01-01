# Notes from reading on boss design

How this was read: web pages came through a tool that hands over detailed notes on a page, not its raw text, so check a detail before you build on its exact wording. The thesis (no. 9) was read in the original, in its relevant chapters only. "Own conclusion" marks what no source says.

## 1. What was read

### 1. Tips from a combat designer: The art of boss design. Mike Birkhead, 2012

https://gamedeveloper.com/design/tips-from-a-combat-designer-the-art-of-boss-design

- A boss needs five things: a conflict, an unfair-looking advantage, a visually special way to overcome it, the player taking part (not watching), and no complication.
- No new buttons or abilities inside the fight. Novelty comes from how the boss makes the known moves matter.
- Name the boss's one trick in a sentence, such as "this one is about wall sliding". Judge each later change by whether it keeps that intent.
- The entrance should hint at the trick, so that it feels fair when it comes.
- Show each important hit on the body: armor falls off, a part breaks, it freezes.

### 2. Boss Up: Boss Battle Design Fundamentals and Retrospective. Itay Keren, GDC 2018

Read as a condensed Chinese translation of the talk by a reader of the site: https://www.gcores.com/articles/103804

- Attacks should leave a way to survive. In a tight space, design the safe spot as carefully as the danger.
- What can be predicted can be mastered. Much randomness makes players feel helpless.
- When the player can't look at the attacker, mark the place of impact: a shadow, a highlight, a beam that narrows before it hurts.
- Difficulty should peak before the end, then ease, so that the player feels the win coming. Each wave has a small peak and release too.
- Phases must change the rules or test another skill. Phases that only add length are bad. Teach first, then test.
- Don't put a new challenge right after the moment that feels like victory. He did this in his own game and regrets it.
- Show progress: a flash on a hit, a glowing weak point, parts that vanish one by one.
- Under 10% of players saw the end of his game, as bosses and puzzles were too hard. Allow more than one way to win.

### 3. Enemy Attacks and Telegraphing. Mike Stout, 2015

https://gamedeveloper.com/design/enemy-attacks-and-telegraphing

- Every enemy asks two questions: "can you avoid my damage?" and "can you hit me?" (This article covers only the first.)
- Warn clearly. The challenge isn't guessing what comes, but answering several small questions that overlap.
- A short delay before the hit makes damage feel fair. In melee the body's wind-up carries it.
- Ranged attacks need more than a pose: gathering particles, a rising sound, a flash, then the shot. Voice works too.

### 4. Using a modular system of maneuvers to design Psychonauts 2's boss fights in a hurry. Danielle Riendeau, 2023, on a talk by Rebecca Vessal

https://www.gamedeveloper.com/marketing/using-a-modular-system-of-maneuvers-to-design-i-psychonauts-2-i-s-boss-fights-in-a-hurry

- Every action is warning, attack, recovery. Actions are data, and chain into longer patterns.
- The same maneuver is reused with other numbers per boss and per phase; light randomness stays within set limits.

### 5. 3 Elements That Every Great Boss Fight Needs. Josh Bycer, 2016

https://www.gamedeveloper.com/design/3-elements-that-every-great-boss-fight-needs

- The three: a setting that belongs to the boss, weight in the story, and a fight that tests the player. A good boss has at least two.
- The setting should favor the boss without crippling the player, and ideally the player can turn it to use.
- The fight shouldn't feel like the rest of the game, but it also mustn't break the game's rules: a boss immune to half the player's tools feels cheap.

### 6. Boss Battle Design and Structure. Mike Stout, 2010

https://www.gamedeveloper.com/design/boss-battle-design-and-structure

- A boss is a test. List the skills to test, invent attacks that test them, and only then give the attacks a look.
- Give the boss a defense (out of reach, shielded, knocking back), or players lock it down and never see its attacks.
- A boss is a story in eight beats: build-up, entrance, basic attacks, escalation, midpoint, everything at once, kill, victory.
- The basic-attack beat is the place to teach. The midpoint is a breather that also raises the stakes.
- Give the kill its own moment, or the player feels robbed of it.

### 7. Die, die, die: Boss battle design in Death's Gambit. Joel Couture, 2018 (a 2D action platformer; interview with a developer)

https://www.gamedeveloper.com/design/die-die-die-boss-battle-design-in-i-death-s-gambit-i-

- House rules: each boss has one thing no other has; new threats keep coming; timing a dodge isn't the only way to win; never from full health to dead by one mistake.
- **They cut a climb on a flying boss's back.** Nobody could settle what a fall should mean (death? climb again?), there was too little room to fight, and falling didn't feel deserved.
- A giant that had to be climbed became optional to climb: the forced steps didn't play to the strengths of the combat. Disabling its foot now buys safety from its smash.
- Make a harder version by adding one or two things to juggle, not by more life and damage.

### 8. How Studio MDHR Builds a Cuphead Boss. Ben Bertoli, 2022 (a giant in 2D)

https://gameinformer.com/feature/2022/12/27/how-studio-mdhr-builds-a-cuphead-boss

- Cramped settings didn't make the giant look big; a wide one did. Small creatures living on him gave scale and were his attacks.
- The attack pattern of the last phase was designed first, and its platforms around it. The last phase is kept from being the longest or hardest.

### 9. Kaijus as Environments (student thesis). Guillem Álava Burgueño, Universitat Politècnica de Catalunya, 2023

https://kiwitrek.github.io/assets/docs/Alava_Guillem_Kaijus_As_Environments.pdf
He studied climbable giants, built one (a 3D arena, then a side-on climb up the body), and tested it on players.

- Treat the body as a level: safe introduction, rising challenges with short rests, a last test. Draw its difficulty as a graph.
- Show one part of the giant at a time. Trying to keep all of it on screen is what usually ruins big bosses.
- In one famous example the giant makes its largest movements during staged shots and holds still while the player has to navigate. The price: it hardly fights, and its minions become the threat.
- Test 1: players got lost, and climbed where they shouldn't. He blocked wrong ways with spikes and **moved the entrance to where players already tried to get on**.
- Test 2: getting _onto_ the body was still the worst moment, even with a jump that pulled players in. A cue and light at the spot were added.
- Test 2: a camera that pointed at the ground during jumps made their height unreadable. A camera following the player's height replaced it.
- The first stretch of the climb was too dangerous straight after phase one, as most arrived hurt. It became easy, with healing.
- Collision shapes that didn't line up with the animated body were the longest-lived trouble.

### 10. Treasure: The Thrill of the Chase. Michael Molinari, 2010 (three chase bosses in shooters)

https://gamedeveloper.com/design/treasure-the-thrill-of-the-chase

- Forks are what makes these chases good: a safe lane where the boss loses no life, or a risky one that ends it sooner.
- A boss that only flees and never fires back is the easiest, and makes the player look like the aggressor.
- Bonuses along risky lanes tempt players into danger by their own choice. Things in the way can be knocked into the boss.

### 11. The Pure Advantage: Advanced Racing Game AI. Eduardo Jimenez, 2009

https://gamedeveloper.com/design/the-pure-advantage-advanced-racing-game-ai

- Plain rubber banding is easy to notice, feels unfair, and makes only the last stretch count.
- Instead each rival aims at a _target point_ some way ahead of or behind the player, and a script moves that point over the race.
- The help has limits: it grows with the distance from the target up to a cap, and stays within the chosen difficulty.
- Near the end the help fades to nothing (over the last 20%), so the finish is earned. It changes how well rivals drive, not only their speed.

### 12. Rubber-Banding as a Design Requirement. Dave Mark, 2010

https://gamedeveloper.com/design/rubber-banding-as-a-design-requirement

- It is right where the core mechanic needs a certain distance: in a game where one can attack only from behind, the player must be kept behind.

### 13. Scroll Back: The Theory and Practice of Cameras in Side-Scrollers. Itay Keren, 2015

https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers

- In fast stretches, shift the view forward. Two classic games use about 25% of the screen width as their offset.
- A camera that merely eases after the player lags behind fast ones, and hides what comes until the last moment.
- On climbs, let the camera move up when the player lands, not during each jump.
- A boss can gently attract the camera. Regions can each have their own framing and zoom. Avoid sudden changes of speed: they cause nausea.

### Shorter reads

- **Chase Scenes, Momentum, and Hidden Treasures**, Connor Cleary, 2011. https://gamedeveloper.com/design/analysis-chase-scenes-momentum-and-hidden-treasures Momentum is the whole appeal of a chase. Anything that invites a stop or a search breaks it. Alternate fast and slow.
- **The Art of Shadow of the Colossus 2/6**, Frederic Fourcade, 2014. https://gamedeveloper.com/design/the-art-of-shadow-of-the-colossus-2-6-gameplay-and-story When the boss is climbed, character design and level design are one job. Each giant is a question of how to get on, answered with tools the player already has.
- **The Making of the Colossi**, Ueda and Kaido, 2005, translated. https://glitterberri.com/extended-developer-interview/making-of-the-colossi/ The body shifts under the climber and changes posture and timing. One grip material was decided early. No two giants fall the same way.
- **Behind Solar Ash's game design**, Bryant Francis, 2022. https://gamedeveloper.com/design/behind-solar-ash-s-eerie-alien-game-design Following huge moving creatures, fast platforming, and timing already use up the difficulty; little room is left for more on top.

## 2a. For a boss that runs away

1. Give the boss a target distance ahead of the hero, not a fixed speed. Move that distance by script: near for a hitting stretch, far for a dodging stretch (11).
2. Limit the help, and let it fade near the end so that the last hit is earned. Never take back at once a gap that was just closed (11, 12).
3. Measure the distance in the hero's own terms, such as seconds of its running and its reach. Nine heroes then get the same number of chances. Test with the slowest and with the shortest reach first (own conclusion).
4. Make its slowing visible and with a cause: it stumbles, turns to attack, climbs, breaks a roof. Hidden braking is what players notice and resent (own conclusion, from 11).
5. Offer forks: a high risky lane that gets a hit in, and a low safe one that only keeps up. Slow heroes survive, good players finish sooner (10).
6. Let it fight back while fleeing, or it is easy and pitiable. What it knocks down can be both hazard and weapon (10).
7. Shift the camera forward by about a quarter screen, and drive it from the chase rather than easing after the hero (13; the driving is an own conclusion).
8. Warn at the landing place as well as on the boss, since the eyes are on the next roof edge (2, 3).
9. Nothing that invites stopping: no searching, no locked gates, no pickups behind (Cleary).
10. Vary the pace: run, short stand, run. The stand is where slow and summoning heroes land most of their hits (Cleary; the second half is an own conclusion).
11. A missed jump should cost distance and a little life, not the whole fight: put the hero back on a roof ahead, still moving (own conclusion, from the unsolved question of falling in 7).
12. End by catching it: one last ledge, its tricks used up, a short easier finish with its own moment (2, 6, 8).

## 2b. For a boss that one climbs

1. Decide first what a fall means. An uncertain or harsh answer got a climb cut from a released game. Advice: a fall costs seconds, not the climb, with a quick way back to the last part reached (7; the advice is an own conclusion).
2. Make getting on the clearest moment of all. Players fail there most. Watch where testers jump, and put the entrance there (9).
3. One look for "you can stand here", used nowhere else on the body. Forbidden parts are visibly hostile (9).
4. Large movements and precise jumps take turns: it heaves while the hero stands or holds on, and is nearly still while the hero jumps (9).
5. It must still fight. If it only holds still, minions become the real enemy and the boss becomes scenery (9).
6. Each shake needs a warning on the spot, as the face is out of view: the footing trembles, dust or scales jump, a groan rises, light runs to the part that will move (own conclusion, from 2 and 3).
7. Give a shake more than one answer: hold on, jump at the right moment, step to a sheltered part, or strike a nerve to stop it. Waiting it out shouldn't be the best (own conclusion, from 7).
8. Treat the body as a level in three parts, each asking another skill, with a short safe place between, and an easy first stretch (9).
9. Frame one part at a time. Show the whole giant at the entrance and at the fall. The camera rises when the hero lands (9, 13).
10. Break something for good at each part, so that progress shows without a bar and each way up looks different (1, 2).
11. Leave another way to hurt it for heroes that climb badly or strike from afar, such as its hands when they come for the hero. Keep the climb the quicker way (7, 2).
12. Let collision follow simple shapes, and draw the body to fit them, not the other way round. Visible and real footing must agree on every frame (9; the order is an own conclusion).

## 2c. Both, within 35 to 60 seconds (own conclusions)

- Eight beats don't fit at full length. Merge them: entrance that shows the trick (3 s), basic pattern (10 to 15 s), a turn (3 s), everything at once (15 to 25 s), finish (5 s).
- That leaves room for one trick and one twist. Each wait longer than about 2 seconds needs something for the player to do or hit.

## 3. Where they disagree

- **Where the hardest point lies.** Stout lets intensity peak late, just before the kill. Keren and the Cuphead team want the end easier than the peak. Both fit if the peak comes at about two thirds.
- **Teaching in the fight.** Birkhead wants no new mechanics in it. Stout allows one in the calm opening, and Keren sees teaching as a proper job of a boss. Safe reading: new situations, no new buttons.
- **Keeping the distance.** Jimenez calls rubber banding unfair and replaces it. Mark calls it legitimate where the mechanic needs it. A fleeing boss is Mark's case, built with Jimenez's limits.
- **Climbing as the fight.** Fourcade and the thesis see it as the great strength of giants. Death's Gambit tried it in 2D with a strong combat system, and cut one climb and made another optional.

## 4. What could not be opened or found

- Keren's boss talk itself: no slides or English transcript found. The Chinese version is condensed, and some of its examples came through garbled, so none are repeated here.
- Vessal's talk: only the short article on it, which says little on how a fight should feel.
- Refused by the site: "Scrolling Levels and Time Pressure" (IndieDB) and the Solar Ash interview at unrealengine.com. "How to design a chase sequence" (Bugnet) led only to the blog's index.
- Stout's follow-up on "can you hit me?" was not found.
- Opened, but of no use here: the Ori and the Blind Forest postmortem (nothing on its escapes), an interview on Praey for the Gods, and a Kill Screen news piece on Death's Gambit.
- **Gaps:** no good article was found on a boss that flees in a platformer, nor on warning of an attack when the boss's face is out of view. Those points are carried over from shooters, racing games and general advice on warnings. Test them early.
