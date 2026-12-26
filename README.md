# FOLD CLAP (`fold-clap`) — v002 · Beta

**FOLD CLAP（FOLD 摺紙 / 對摺拍殺）** is a minimalist, zero-dependency offline origami puzzle for phones, tablets, and desktops.

Fold a 6×6 washi paper sheet along any of its 5 horizontal or 5 vertical creases to smash colliding ink dots before their 4-turn life halos run out.

- **Live Demo (GitHub Pages)**: [https://peterkuo.github.io/fold-clap/](https://peterkuo.github.io/fold-clap/)
- **Source**: [https://github.com/peterkuo/fold-clap](https://github.com/peterkuo/fold-clap)

## Core Rules

1. **Single-finger whole-board drag** (or press & hold an edge crease arrow to preview, release to fold) to fold the 6×6 paper with real-time 2.5D translucent preview.
2. **Collision Smash**: Two colliding ink dots shatter and clear together regardless of remaining life.
3. **Lone Transfer**: Unmatched dots on the folded flap stamp across to their mirror cell (subtle alternating grid tint hints parity).
4. **4-Turn Life Halo (`4 → 3 → 2 → 1`)**: New dots spawn at life `4`. Normally all surviving dots lose `1` life after a fold; hitting `0` bursts the paper (Game Over).
5. **Time Resonance (≥2 pairs smashed in 1 fold)**: No countdown this turn, all surviving dots gain `+1` life (hard cap `4`), and score multiplies.
6. **Paper Shockwave (≥3 pairs smashed in 1 fold)**: Also shatters 1 lowest-life orphan dot automatically (highlighted with a target reticle during preview).
7. **Two Modes**:
   - **Endless**: Chase high score, max single-fold smash, and Origami Ranks (`Paper Plane → Paper Crane → Origami Lotus → Phoenix → Crown`).
   - **Daily Fold**: Deterministic daily board (Mulberry32 seeded by local date, 10 fixed dots with no new spawns; if 1 lone dot remains after a smash, Final Echo clears it automatically) — clear the board in the fewest folds and share an Emoji crease report.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/fold-clap/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a single portable offline HTML file.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
