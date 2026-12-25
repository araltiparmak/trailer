# trailer

An agent skill that makes HTML slide decks with a live WebGL scene. Users install only `skills/trailer/`; the root `index.html` is the demo.

- GitHub Pages serves `main` as the live demo, so every merge publishes it. The demo loads `film.css`, `film.js` and `scenes.js` from `skills/trailer/deck/`: a change to the skill changes the live page too.
- `scripts/check.sh` opens the demo in every theme; CI runs it. Run it after a change to the demo or to `deck/`. It needs `shellcheck`, Node and Chrome (`CHROME=/path/to/browser`).
- A shader that does not compile leaves the slides readable on a flat colour, so it is easy to miss by eye. `check.sh` catches it. It does not judge how a scene looks: open the page for that.
- Decks are plain files with no build step and no packages. Keep it that way.
- `deck/index.html` is a template that agents read once per deck. Its `{{...}}` parts are filled in by them, so keep it short.
- A new or renamed theme changes `scenes.js`, `film.css`, the comment at the top of `deck/index.html`, the table in `SKILL.md`, and the README with its picture in `images/`. The demo buttons follow `scenes.js` by themselves; the number of themes on its slides does not.
