# Fated Clash

A 2D platform fighting game that runs in the browser, on phone and computer.

**Play:** https://deepender-singh.github.io/fated-clash/

- Four fighters: Ronin (samurai), Goon (fighter), Holy Angel (angel) and Plasma (ninja)
- Weapons fall from the sky and break after some use: katana, hammer, spear, knife, frost bow, black hole knuckles, bomb and poison bomb
- Four stages: jungle, graveyard, Angel Eye and Satan's Home
- Limit Break: fill the bar, press Heavy once, and a full-screen attack plays. Ten of them, one for each weapon and each fighter's bare hands
- Play against the computer, or 2 players on one keyboard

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
| `index.html` | The page: menu, names and bars, touch buttons, styles |
| `game.js` | Fighters, bot, camera, bars, main loop, controls |
| `art.js`, `figure.js`, `cast.js` | How a fighter is built and painted |
| `scene.js`, `stages.js`, `angel.js`, `satan.js` | The stages. `background()` in `scene.js` paints them |
| `arms.js`, `liquid.js`, `fx.js`, `power.js` | Weapons, charged attacks, hits and light |
| `limit.js` | Limit Breaks |
| `show.js`, `voice.js`, `laugh.js`, `music.js` | Entrances, K.O., voices and music |

Kept fast on phones by: painting the background at a lower size for every second picture, keeping the painted picture of a fighter, and touching the page only when a value changes. With every release, raise `VERSION` in `index.html`, the `?v=` numbers and `version.txt`.
