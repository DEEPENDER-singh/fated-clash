# Fated Clash

A 2D platform fighting game that runs in the browser, on phone and computer.

**Play:** https://deepender-singh.github.io/fated-clash/

- Story: Kuro Oni against thirteen fighters, from Ronin to Ajasur, with a few words before every fight. How far you are is remembered on the device
- Four fighters from the start: Ronin (samurai), Crusher (fighter), Holy Angel (angel) and Plasma (ninja)
- Ten bosses: Kuro Oni comes with the story, the others (Gorhan, Nazar, Baazigar, Himraj, Gulnaar, Yantra, Jaal, Kaal, Ajasur) are unlocked by beating them. Everybody fights with bare hands and with the weapons that fall from the sky. A boss also has a special power: a full charge with bare hands
- Weapons fall from the sky and break after some use: katana, hammer, spear, knife, frost bow, black hole knuckles, bomb and poison bomb
- Four stages: jungle, graveyard, Angel Eye and Satan's Home
- Play against the computer, or 2 players on one keyboard
- Practice mode: seven short lessons against a dummy
- Your own name, shown in every fight

## Controls

| | Move | Jump | Down | Light | Heavy (hold to charge) | Dodge | Swap weapon |
|---|---|---|---|---|---|---|---|
| 1 player | A / D | W | S | J | K | L | E |
| 2 players, P1 | A / D | W | S | F | G | H | R |
| 2 players, P2 | Left / Right | Up | Down | J | K | L | I |

On a phone, use the on-screen stick and buttons (push the stick up to jump). The round arrow button turns the game sideways.

Plain HTML, CSS and JavaScript. Open `index.html` to run it.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page: screens, names and bars, touch buttons, styles |
| `lobby.js`, `lobby.css` | Home screen, character screen, panels, player name |
| `hero.js` | The moving fighter on the round platform |
| `practice.js` | The lessons and the dummy |
| `bosses.js`, `bosses2.js`, `bosses3.js` | How the ten bosses are painted, their weapons and numbers |
| `bosspower.js` | The special power of each boss, their colours, voices and arrival sounds |
| `story.js` | The thirteen story fights, what is said, what is unlocked |
| `game.js` | Fighters, bot, camera, bars, main loop, controls |
| `art.js`, `figure.js`, `cast.js` | How a fighter is built and painted |
| `scene.js`, `stages.js`, `angel.js`, `satan.js` | The stages. `background()` in `scene.js` paints them |
| `arms.js`, `liquid.js`, `fx.js`, `power.js` | Weapons, charged attacks, hits and light |
| `show.js`, `voice.js`, `laugh.js`, `music.js` | Entrances, K.O., voices and music |

Kept fast on phones by: painting the background at a lower size for every second picture, keeping the painted picture of a fighter, and touching the page only when a value changes. With every release, raise `VERSION` in `index.html`, the `?v=` numbers and `version.txt`.
