<p align="center">
  <img src="docs/logo.svg" alt="Mossy's Climb" width="440">
</p>

<p align="center">
  <b>A tiny pixel-art platformer about climbing a very tall mountain.</b><br>
  Stormbeak the thunder crow stole the Dawn Gem and flew to the summit. Go get it back.
</p>

<p align="center">
  <a href="https://razee4315.github.io/mossys-climb/"><img src="https://img.shields.io/badge/▶_PLAY-in_your_browser-a6f27c?style=for-the-badge&labelColor=1a1428" alt="Play in your browser"></a>
  <a href="https://github.com/Razee4315/mossys-climb/releases/latest"><img src="https://img.shields.io/github/v/release/Razee4315/mossys-climb?style=for-the-badge&label=Android%20APK&color=ffd84a&labelColor=1a1428" alt="Download the Android APK"></a>
</p>

<table>
  <tr>
    <td><img src="docs/ruins.png" alt="Sky Ruins: a gem grows legs and runs"></td>
    <td><img src="docs/boss.png" alt="Stormbeak's Roost: the boss fight"></td>
  </tr>
  <tr>
    <td><img src="docs/frost.png" alt="Frostbite Peaks: ice, wind and spikes"></td>
    <td><img src="docs/climbers.png" alt="Choose your climber"></td>
  </tr>
</table>

## What's up the mountain (v2.0.0)

- **14 levels across 12 painterly biomes**, from Mossy Meadow and Whisperwood to Bramblehorn's Hollow, Crystal Sanctum, Ignis Crucible, Frostqueen's Spire, Cloud Garden, and Stormbeak's Roost — with **4 multi-phase Boss fights**!
- **10 playable climbers**, EVERY one with a unique active power + universal Crouch-Slide & **Super Fever Burst**:
  - **Mossy** (Tongue Grapple + Wall Grip), **Pip** (Double Jump + Gale Gust), **Ember** (8-Way Flame Dash that resets on KO), **Bruno** (5 Hearts + Seismic Slam & Shockwaves), **Luna** (Ear Glide + Moon Phase Blink), **Coral** (Bubble Cannon that traps foes as bouncy platforms), **Quill** (Turbo Spin-Roll + Wall Ricochet), **Zap** (Chain Lightning Arc), **Nyx** (Phantom Swoop + Night Vision), and **Golden Mossy** (Legendary hybrid).
- **7 Power-up Orbs:** Super Star, Bubble Shield, Sky Wings, Gem Magnet, **Time Crystal** (slow-mo!), **Inferno Orb** (orbiting fireballs!), and **Titan Acorn** (grow giant!).
- **20 enemy types + 4 Multi-Phase Bosses:** King Bramblehorn, Ignis Rex, Glacia the Frost Monarch, and Stormbeak Emperor — plus a **Boss Rush** mode!
- **Bonuses & Replayability:** Hidden **Golden Relics** (1 per level), **Campfire Gem Shop** (6 equippable Charms & 6 Cosmetic Hats), **12 Trophies**, Combo Style Rank meter, Dash Crystals, Grapple Rings & Boost Rings!
- **Painterly pixel-art backgrounds & 60 FPS optimization:** Non-geometric dithered mountains, organic foliage, swaying grass, pre-baked lighting masks, zero-GC pooled particles, and **77 layered SFX + 18 dynamic music tracks**.
- **No engine, no libraries, no image files.** Everything is generated procedurally in code.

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
node tools/verify.js 4    # prove level 4 is beatable (a few minutes per level)
```

- `src/` holds the game modules and `shell.html`. Never edit `04-platformer.html` by hand.
- `src-tauri/` is the Tauri 2 shell. The Android APK is built **only in GitHub Actions**: every push to `main` bumps the version, builds an arm64 APK, and publishes a release. All Android tweaks live in `tools/android/patch-android.mjs`.
- Optional repo secrets for a permanent signing key: `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- Debug URLs: `?level=3` jumps to a level, `?sprites` (and `?sprites=2`) show the sprite sheets, and `?debug` exposes `window.MC`.

</details>
