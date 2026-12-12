![Mossy’s Climb title screen](docs/title.png)

<p align="center">
  <b>A tiny pixel-art platformer about climbing a very tall mountain.</b><br>
  Stormbeak the thunder crow stole the Dawn Gem and flew to the summit. Go get it back.
</p>

<p align="center">
  <a href="https://razee4315.github.io/mossys-climb/"><img src="https://img.shields.io/badge/▶_PLAY-in_your_browser-a6f27c?style=for-the-badge&labelColor=1a1428" alt="Play in your browser"></a>
  <a href="https://github.com/Razee4315/mossys-climb/releases/latest"><img src="https://img.shields.io/github/v/release/Razee4315/mossys-climb?style=for-the-badge&label=Android%20APK&color=ffd84a&labelColor=1a1428" alt="Download the Android APK"></a>
</p>

Open [04-platformer.html](04-platformer.html) locally to play offline. Select **Start Climb** to go straight into the meadow, or press **X** on the title screen to watch the story.

<table>
  <tr>
    <td><img src="docs/retry.png" alt="A retry in Mossy Meadow with a warning over the red buds"></td>
    <td><img src="docs/bramblehorn.png" alt="Mossy faces King Bramblehorn in Boss Rush"></td>
  </tr>
</table>

## What's up the mountain

- **14 levels, 12 biomes and 4 bosses.** Climb from the meadow to Stormbeak’s Roost or take on all four fights in Boss Rush. Watch the landing marks and look for an opening after each attack.
- **60 surprise traps and 45 checkpoints.** Each trap starts as you approach. Listen for its cue and watch the ground. After a fall, a dotted trail shows your last moves and a short tip tells you what to try next.
- **10 climbers.** Mossy can snag rings and pickups with his tongue. Other climbers can blink, glide, roll, dash or turn enemies into bouncing bubbles. Every climber can slide and unleash a Super.
- **7 power-ups.** Use a shield to survive a trap, slow spinning flames with a Time Crystal or pull in gems with a magnet. Dodge traps cleanly to charge your Super. Rollers and double bursts also pay bonus gems once per encounter.
- **Hidden routes and rewards.** Collect relics, spend gems on hats and charms at the camp shop, and earn 12 trophies.
- **Difficulty options.** Surprise traps are lethal by default. Switch on Assist for practice or One Hit KO for a tougher run.

The game draws its pixel art on Canvas and synthesizes its score and sound effects in the browser.

## Controls

| | Keyboard | Phone |
|---|---|---|
| Move | Arrows / WASD | Dynamic ◀ ▶ zone on the left (slide seamlessly) |
| Jump (hold = higher) | Space / Z | Tap lower-right ▲ zone |
| Crouch-Slide / Drop through planks | Down (+ Jump) | ▼ button or slide left thumb down (+ ▲) |
| Active Climber Power | X / Shift / J | Power button (shows exact power & cooldown ring) |
| Super Fever Burst | E / Q / V | Glowing SUPER button when charged |
| Retry / Pause | R / Esc / P | Top-right ↺ / ❚❚ or Android Back button |

Gamepads work too. Progress saves automatically.

<details>
<summary><b>For developers</b></summary>

<br>

```bash
node tools/build.js       # bundle src/ into 04-platformer.html and dist/index.html
npm test                  # check traps, respawns, power-ups, Meadow and Boss Rush
node tools/verify.js 4    # search for a route through level 4 within a state budget
```

- `src/` holds the game modules and `shell.html`. Never edit `04-platformer.html` by hand.
- `src-tauri/` is the Tauri 2 shell. The Android APK is built **only in GitHub Actions**: every push to `main` bumps the version, builds an arm64 APK, and publishes a release. All Android tweaks live in `tools/android/patch-android.mjs`.
- Optional repo secrets for a permanent signing key: `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- Debug URLs: `?level=3` jumps to a level, `?sprites` (and `?sprites=2`) show the sprite sheets, and `?debug` exposes `window.MC`.

</details>
