---
name: trailer
description: Builds an HTML slide deck that plays like a movie trailer, for a team result, hackathon, demo or launch, in one of seven themes (airmail, circuit, blueprint, watch, vinyl, deep, dojo) with a live animated scene behind every slide, a camera that moves between shots, and rolling credits. Use when the user asks for a movie, film, trailer or cinematic theme for slides, for one of these themes, or for the "hackathon deck" style.
---

# Trailer

The `deck/` folder (next to this file) is the deck. `index.html` holds the slides and is the only file to fill. `film.css` styles the seven themes, `film.js` runs the slides, the camera and the credits, and `scenes.js` draws the scene of each theme with WebGL.

## Themes

Set `data-film` on the `<html>` tag. The scene, typeface, colours, card style and the way words arrive all follow from it.

| `data-film` | Scene | Cards become | Fits |
|---|---|---|---|
| `airmail` | A sealed letter over the clouds that opens as night turns to dawn, with more letters on their way | Letters with a stamp and a striped edge | Email, messages, launches |
| `circuit` | A circuit board in the shape of a letter that turns into a paper letter, pixel by pixel | Chips with copper pins | Email systems, automation, moving from an old way to a new one |
| `blueprint` | A white-line drawing of a house that is built from the ground up and ends as a building at dusk | Drawing sheets with a dimension line | Plans, architecture, a new product, before and after |
| `watch` | The movement of a watch: wheels that hang apart, then drive each other | Steel plates with blue screws | Processes, reliability, parts and teams that work together |
| `vinyl` | Light. A record that plays, with a needle that moves inward | Record sleeves | Retrospectives, a year in review, a list of releases |
| `deep` | The sea, from daylight under the surface down to the dark, with a jellyfish | A depth gauge beside the words | Research, root causes, data, anything below the surface |
| `dojo` | Light. Ink mountains, a red sun, a brush circle | Hanging scrolls | Discipline, craft, training, doing less |

The scene moves on with the slide type. To pick its state yourself, set `data-mood` on a slide, from 0 (the first slide) to 1 (the last): `airmail` sealed to open, `circuit` electronics to paper letter, `blueprint` drawing to building, `watch` apart to running, `vinyl` first groove to last, `deep` surface to deep water.

When the user names a film or a mood, take the nearest theme. When they name nothing, pick by the "Fits" column and say which one you took. Evoke a genre with words and simple shapes only: no film title, character, logo, quote or poster art.

## Steps

1. Copy the `deck/` folder to a work folder and set `data-film` in its `index.html`. Put each screenshot next to it as a JPEG of 1600 px or less (`sips -Z 1600 in.png --setProperty format jpeg --out shot.jpg`).
2. Replace every `{{...}}` placeholder. Delete the slide types the deck does not need, copy the ones it needs more than once, and put them in the order the content needs. Keep 10 slides or fewer, with the title first and the credits last.
3. Check that no placeholder is left: `grep -c '{{' index.html` prints 0.
4. Run `scripts/preview.sh index.html <out.png>` and read the sheet. Done means: nothing is clipped or overlaps, no title runs past 3 lines, the words on the title slide stay clear of the picture, and every slide makes sense at a glance. Shorten text to fix a slide; do not shrink fonts.
5. Hand it over: publish `index.html`, `film.css`, `film.js`, `scenes.js` and the images as an Artifact with `publish_files`. Without that tool, give the path of `index.html`, which opens in any browser.

## Slide types

- **Title**: the team, event or date, the title in 2 to 5 words, one line that says what the deck is about.
- **Title card**: one short line alone on the screen, to open a new part. Use one or two in a deck.
- **Numbers**: 3 big numbers, the first one shown largest, of 6 characters or fewer. Every number comes from the user or a source, and `.note` names the source.
- **Before and after**: a split screen. The `.on` half is the new way, or the one you recommend. When the other half is another team's way, write it with respect.
- **Cards**: 3 reasons, roles or lessons.
- **Screenshot**: one image with a caption.
- **List**: 4 to 6 short items.
- **Credits**: the people and what each one did, the one thing to remember, a button with a link, and what happens next, which fades in when the roll ends. The roll sets its own length from the content; a click skips it, and reduced motion turns it off.

## Writing

The scene is the show; the words stay plain.

- One message per slide, in a short sentence that states a fact.
- No slogans, hype, jokes, puns or movie phrases, unless the user writes them.
- Use the user's names and roles as given, without nicknames.
