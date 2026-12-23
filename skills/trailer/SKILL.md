---
name: trailer
description: Builds an HTML slide deck that plays like a movie trailer, for a team result, hackathon, demo or launch, in one of four themes (airmail, circuit, deep, dojo) with a live animated scene behind every slide and rolling credits. Use when the user asks for a movie, film, trailer or cinematic theme for slides, for one of these themes, or for the "hackathon deck" style.
---

# Trailer

The `deck/` folder next to this file holds everything but the words. You write one small file, `index.html`, with the slides. `film.css`, `film.js` and `scenes.js` do the rest: they are long, finished and the same for every deck, so copy them without opening them.

## Themes

`data-film` on the `<html>` tag sets the scene, the typeface, the colours, the cards and the way words arrive.

| `data-film` | Scene | Cards become | Fits |
|---|---|---|---|
| `airmail` | A sealed letter over the clouds that opens as night turns to dawn | Letters with a stamp and a striped edge | Email, messages, launches |
| `circuit` | A circuit board in the shape of a letter that turns into a paper letter | Chips with copper pins | Email systems, automation, moving from an old way to a new one |
| `deep` | The sea, from daylight under the surface down to the dark, with a jellyfish | A depth gauge beside the words | Research, root causes, data, anything below the surface |
| `dojo` | Light. Ink mountains and a red sun, seen from a training hall with tatami mats and wooden swords | Hanging scrolls | Discipline, craft, training, doing less |

Take the theme nearest to the film or mood the user names. When they name nothing, pick by the "Fits" column and say which one you took. Evoke a genre with words and simple shapes only: no film title, character, logo, quote or poster art.

The scene moves on with the slide type. To pick its state yourself, set `data-mood` on a slide, from 0 (the start of the scene above) to 1 (its end). In `dojo`, .5 is the open hall and 1 a brush circle on paper.

## Steps

1. Copy `film.css`, `film.js` and `scenes.js` from `deck/` to a work folder. Put each screenshot next to them as a JPEG of 1600 px or less (`sips -Z 1600 in.png --setProperty format jpeg --out shot.jpg`).
2. Read `deck/index.html` once. It shows the markup of the eight slide types and what each one is for. Write the `index.html` of the work folder in one go, with the slide types the content needs, in the order it needs them: 10 slides or fewer, the title first and the credits last.
3. Run `scripts/preview.sh index.html <out.png>` and read the sheet. Done means: nothing is clipped or overlaps, no title runs past 3 lines, the words on the title slide stay clear of the picture, and every slide makes sense at a glance. Fix every fault in one edit, by shortening text and never by shrinking fonts, then draw the sheet once more. No fault, no second sheet.
4. Hand it over: publish `index.html`, `film.css`, `film.js`, `scenes.js` and the images as an Artifact with `publish_files`. Without that tool, give the path of `index.html`, which opens in any browser.

## Writing

The scene is the show; the words stay plain.

- One message per slide, in a short sentence that states a fact.
- No slogans, hype, jokes, puns or movie phrases, unless the user writes them.
- Use the user's names and roles as given, without nicknames.
