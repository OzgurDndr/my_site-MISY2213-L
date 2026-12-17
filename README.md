# PIXEL HELL

Link: https://ozgurdndr.github.io/my_site-MISY2213-L/  
Made by: Özgür (24MISY1008)

## Idea
PIXEL HELL is a browser bullet hell game where you steer with the mouse and survive growing enemy waves and a boss every minute. It is for people who love bullet hell games and fast, high-stimulation “ADHD-style” content. It stands out by mixing bullet dodging with key-combo events, a configurable character-event pool, and *Berserk*-inspired Guts and Griffith events.

## Signature interaction
Time-limited arrow combos interrupt the fight. Guts can drop the Dragonslayer and open a rippling red clearing zone; Dört Kol can land in the map and clear a wide area; Cyclops can fire a line laser; Raze can deploy a robot vacuum that clears nearby bullets and explodes shortly before the boss arrives; and Ahri can launch a charm orb that travels to the edge of the map and returns. Fail Griffith’s combo and he transforms, stays at the top of the screen and doubles bullet speed and enemy fire rate until the next boss arrives.

From Settings, players can choose which character events may enter the pool. At least one event character must remain selected. Guts and Griffith events can be disabled together: when disabled, Guts is removed from the event pool and Griffith cannot trigger.

## Visual language
- **Style:** pixel art on a plain black background. I like pixel art games in general, and I think the style suits bullet hell games well.
- **Colors:** background `#000000`, text `#fdf6e3`, accent `#f4d03f`, danger `#ff3b5c`, pink `#ff66b2`, purple `#9b4dff`.
- **Fonts:** Press Start 2P (headings, buttons, HUD) and VT323 (descriptions).
- **Images:** Guts, Griffith, the transformed Griffith, the pendant, Dragonslayer, Dört Kol, Cyclops, Raze, the new robot vacuum, and Ahri assets are part of the event presentation. Player characters, enemies, bosses and bullets are drawn with code on Canvas.
  - Raze deploys `robotsupurge_new.png`; this is an event result rather than a separate character-event pool entry.
  - Ahri uses `ahri_stand.png`, `ahri_no_top.png`, and `ahri_top.png`.
  - Style sentence: “2D pixel art, in the style of the reference image, a single isolated character on a fully transparent background.”
  - Example prompt (translated from Turkish): “The character Guts from the BERSERK manga in 2D pixel art, wearing the slayer armor but no helmet, holding the Dragonslayer. His expression is angry and he is shouting. In the style of the reference image, a single character isolated on a fully transparent background with no scenery.”

## Technologies and libraries
- **HTML, CSS, vanilla JavaScript:** page structure, menus and game logic.
- **Howler.js 2.2.4:** plays the sound effects and the five music tracks, which are generated in code.
- **GSAP 3.12.5:** animates notifications and the game over panel.
- **localStorage:** saves unlocks, best time, language, selected event characters and settings.
- **Google Fonts:** loads the two pixel fonts.

The main menu and settings include Turkish and English language selection. The How to Play view includes an event guide with character images and descriptions. Buff and item pickups also have glow/highlight effects for clearer visibility.

## How I worked with AI
- **Tools:** Antigravity, Google Flow and Claude.
- **Three prompts that worked best** (translated from Turkish):
  1. The Guts image prompt above.
  2. “For the boss that comes every minute, create a big character mixed from different geometric shapes. It must look very large and use all the enemy bullets with no pattern (homing bullets much more rarely). It stays at the top of the map and only moves randomly left or right.”
  3. “If the player completes the combo, Griffith disappears and the game continues. If not, Griffith disappears, a huge Griffith_necklace appears in the middle of the screen, then it goes and a huge Griffith_transform appears. At this point the game continues.”
- **One thing the agent got wrong and I fixed:** The AI made the effect after the Dragonslayer lands without following the pixel art style. I had it redone as pixel art and then added ripples.
- **Most important design change, and why:** I removed the maps. I drew two maps and gave them to the AI, but even a simple map hurt playability: projectiles blended into the background, and the result looked very different from my drawings. I replaced them with a plain black background.
- **A suggestion I didn’t accept, and why:** The AI suggested 2–3 second looping music. I wanted longer tracks where the melody keeps going at different pitches, so it could hold up over a long run.

## Challenges and what I learned
Map design was very hard for me. I learned that giving references without overdoing it, and restricting the AI as little as possible, gives better output and makes later changes go better.

## Sources and licences
- **Fonts:** Press Start 2P and VT323 from Google Fonts, SIL Open Font License 1.1.
- **Libraries:** Howler.js, MIT License. GSAP, GreenSock’s standard no-charge license.
- **Sounds and music:** generated by the code in `src/audio.js`.
- **Images:** Guts, Griffith and Dragonslayer assets were made with Google Flow; Dört Kol, Cyclops, Raze, the robot vacuum and Ahri assets are supplied or fan artwork assets used in this project.
- **Characters and names:** Guts, Griffith and the Dragonslayer come from *Berserk* by Kentaro Miura; Raze comes from *Valorant*; Ahri comes from *League of Legends*. Some boss names refer to *The Legend of Zelda*. This is an unofficial fan project; those rights belong to their owners.
- **Icons and 3D models:** none.
