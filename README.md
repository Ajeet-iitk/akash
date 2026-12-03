<div align="center">

<img src="favicon.svg" width="76" height="76" alt="AKASH star sigil">

# AKASH

**a game about the space between**

You cannot move the light. You can only bend the space around it.

[![Play AKASH](https://img.shields.io/badge/PLAY%20NOW-ajeet--iitk.github.io%2Fakash-f4c879?style=for-the-badge&labelColor=0a0b1e)](https://ajeet-iitk.github.io/akash/)

`webgl` · `canvas 2d` · `web audio` · `zero dependencies` · `one index.html`

</div>

![AKASH — the night sky hero](assets/img/hero.jpg)

---

## The idea

**AKASH** (आकाश — *sky*) is a small gravitational game about restraint.

A drifter falls forever through a sky that remembers. You never touch it. Instead you press and hold anywhere to fold a gravity well into space itself, and watch the little light curve toward it. Gather the lost motes, avoid the rifts, and the gate will open.

Every constellation you finish is **drawn into your own private dome** and kept there. The sky is not a level select. It is a record of what you did.

- **13 constellations** — twelve in the story, and one that does not belong.
- **Three ways to drift** — Story, Zen (endless, no rifts) and Void (faster light, hungrier dark).
- **13 secrets** hidden in the sky, the logo, the console, the credits, and the quiet.
- **Hindi, English and Hinglish** — every level name, poem, guide and interface string.
- **A living universe** — a black nebula, drifting stars, shooting stars, and a silent fleet that crosses the dark now and then.
- **A dangerous sky** — black holes and wormholes bend and fold space, nebulae drag you slow, pulsars sweep lethal beams, and a dying planet, orbiting satellites and hunting shards stand between you and the gate.
- **A guide for every level** — the intro card and the `?` button explain exactly what lives in each sky, in all three languages.
- **Fullscreen drift** — one button (or `F`) takes the stage edge to edge, on desktop and mobile.
- **A black hole in your hand** — on the homepage, every click pulls the actual nebula, stars, dust and constellations toward the pointer. The cursor itself is a small event horizon, with light and dust bending into it as you move.
- **Music and effects, separately** — the Interstellar theme under your own volume control, plus hand-built sound effects you can mute on their own.

No frameworks. No build step. No tracking. No accounts. Just the browser.

---

## How to play

| Action | Desktop | Touch |
| --- | --- | --- |
| Bend gravity | Press and hold, drag | Press and hold, drag |
| Let the well go / recharge | Release | Lift your finger |
| Pause | `Esc` or the pause button | Pause button |
| Restart the drift | `R` | — |
| Fullscreen | `F` or the expand button | Expand button |
| Level guide | `?` in the HUD | `?` in the HUD |
| Sound on / off | `M` or the speaker icon | Speaker icon |
| Music / effects mix | Sliders icon in the navbar | Sliders icon |
| Language | `EN` / `हिं` / `HG` in the navbar | Menu → Language |

Hold to pull the drifter, but watch the **energy arc** at the top: a well costs energy, and letting go is how you refill. Rifts hurt. Some levels add wind, moving anchors and a hungry eclipse. The deep sky adds worse things: black holes with a lethal horizon, wormholes that fold you across the stage, nebulae that drag the light, spinning pulsar beams, a cracked dying planet, satellites in fast orbit, and shards that hunt you. Every level's intro and `?` guide tell you which ones are awake. The gate only opens once every mote is gathered.

![AKASH gameplay — a gravity well bending the drifter's path](assets/img/game.jpg)

<p align="center">
  <img src="assets/img/guide.jpg" width="49%" alt="AKASH — the per-level guide">
  <img src="assets/img/fullscreen.jpg" width="49%" alt="AKASH — fullscreen drift">
</p>

---

## What lives in the dark

Every sky introduces its own dangers, and every one is explained before you fall into it.

| Thing | What it does |
| --- | --- |
| **Black hole** | A bottomless pull with a photon ring. The event horizon costs a spark — circle wide. |
| **Wormhole** | Two doors, one fold in space. Enter one, leave from the other. |
| **Nebula** | Thick gas that slows the drifter and hides what is inside. |
| **Pulsar** | A spinning radiation beam. Cross only when the beam is turned away. |
| **Dying planet** | A cracked world with heavy gravity and a solid surface. |
| **Satellites** | Small, fast debris in orbit. Time your pass. |
| **Hunters** | Shards that chase the light. Trap them in your well to break them. |

---

## Your sky

Finish a constellation and its stars are written permanently into the dome. Finish all twelve and something else opens. The sky is stored in `localStorage` on your device — no servers, no sync, no expiry.

![AKASH — the dome with written constellations](assets/img/sky.jpg)

---

## Explore

The homepage hides a small orbit map instead of a grid of cards. Each star is a door to a different part of the site: the game, your sky, the secrets, the sound, the languages, the modes. Touch a star to read what it carries.

![AKASH — the Explore orbit map](assets/img/explore.jpg)

---

## On a phone

The stage becomes a tall 4:5 sky, the HUD rearranges itself, the orbit map tightens, and the menu carries the language switch. Everything is drawn at device pixel ratio and driven by normalized coordinates, so a well bends the same on a 390 px screen and a 4K monitor.

<p align="center">
  <img src="assets/img/mobile.jpg" width="390" alt="AKASH on a phone — the tall stage and gravity well">
</p>

---

## The thirteen secrets

<details>
<summary><b>Open for hints — no full spoilers</b></summary>

| # | Secret | A nudge |
| --- | --- | --- |
| 01 | The Void Code | ↑ ↑ ↓ ↓ ← → ← → B A — the oldest spell. |
| 02 | The True Name | Type the sky's own name, anywhere. |
| 03 | A Wish | A star falls through the hero's sky. Catch it. |
| 04 | The Quiet | Do nothing. For a long, long while. |
| 05 | The Weaver's Room | Tap the little star inside the logo — seven times. |
| 06 | The First Sound | ॐ — somewhere in the credits. |
| 07 | Untouched | Write a constellation without a single wound. |
| 08 | The Ninth Constellation | Five quiet stars do not belong in your sky. Find them all. |
| 09 | Chromatic Drift | Three fingers on a touchscreen. Or say the word. |
| 10 | The Foundation | Tap the footer star three times. |
| 11 | A Whisper in the Machine | Open the console. Listen. |
| 12 | The Whole Sky | Finish all twelve constellations. |
| 13 | The Silent Fleet | Something long and silver crosses the sky. Touch it. |

</details>

There is also a permanent reward for catching the falling wish, and a secret thirteenth constellation for anyone who finds all five strange stars. The Secrets section in the game keeps count — and keeps the hints.

---

## Built with

Everything in this repository is hand-written:

- **WebGL** — a fractal-noise nebula shader, a void palette, and one full-screen quad that never stops breathing. It bends around the cursor's black hole too. If a browser has no WebGL (or the GPU drops the context), a painted CSS nebula steps in so the home screen is never a blank black sheet.
- **Canvas 2D** — pinned parallax stars, shooting stars, the passing fleet, the dome, motes, black holes, wormholes, nebulae, pulsars, a dying planet, satellites, hunters, particles, gravity wells, trajectory previews and the whole game.
- **Web Audio** — the music bus and every sound effect (well, portal, hurt, chime, warp) synthesized at runtime. The score itself is the Interstellar theme, streamed from `assets/audio/`.
- **Vanilla JS + CSS** — no framework, no bundler, no image assets. The favicon is an SVG.

### Project structure

```text
.
├── index.html              the whole site: hero, game, explore, sky, secrets, about
├── 404.html                a star that never existed
├── favicon.svg             the sigil
├── assets/
│   ├── css/style.css       layout, motion, responsive rules
│   ├── js/
│   │   ├── i18n.js         English / Hindi / Hinglish + level poems + secret hints
│   │   ├── audio.js        music bus, volume mixing and SFX
│   │   ├── background.js   WebGL nebula, star field, black-hole clicks, ships, hero canvas, dome
│   │   ├── game.js         fixed-timestep engine, physics, levels, hazards, rendering
│   │   └── app.js          UI, routing, persistence, dome, guides, fullscreen, secrets
│   ├── audio/              interstellar.mp3 — the score
│   └── img/                screenshots used in this README
└── README.md
```

### Music

The background score is **“Interstellar Main Theme” by Thomas Krüger (Gagik Makichian)**, used at the project owner's request. All sound effects are original and synthesized in the browser. If you fork this, check the track's licence for your own use.

---

## Run it locally

There is no build step. Any static file server works:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then open <http://localhost:8000>.

> Browsers keep audio locked until a real gesture. Click **Begin the Drift** once and the score fades in.

---

## Notes

- **Accessibility** — keyboard-playable menus and buttons, visible focus states, `prefers-reduced-motion` support, and a skip link to the game.
- **Performance** — the nebula renders at a reduced internal resolution and pauses when the tab is hidden; the game uses a fixed timestep so physics behaves the same at 60 Hz and 144 Hz.
- **Privacy** — no analytics, no cookies, no network calls after the page loads. Your sky never leaves your device.

---

<div align="center">

**Made by [Ajeet Kushwaha](https://github.com/Ajeet-iitk)**

*The sky remembers. Go and write something in it.*

[Play AKASH](https://ajeet-iitk.github.io/akash/) · [Report a strange star](https://github.com/Ajeet-iitk/akash/issues)

</div>
