# trailer

An agent skill that makes slide decks that play like a movie trailer. A live scene sits behind every slide, and it moves on when you do.

**[Open the live demo](https://araltiparmak.github.io/trailer/)** and change the theme with the buttons at the bottom.

[![Four slides of one deck in the blueprint theme. The house behind them is a white-line drawing on the first slide, half built on the second, and a finished building with its lights on at the end.](images/deck.jpg)](https://araltiparmak.github.io/trailer/?film=blueprint)

One deck in the `blueprint` theme: a drawing on the first slide, a building with its lights on at the last.

## Install

```bash
npx skills@latest add araltiparmak/trailer
```

Then ask your agent:

```text
Make a trailer deck for our demo on Friday, from the notes in demo.md.
Turn this release into five slides, in the vinyl theme.
```

## Themes

A theme sets the scene, the camera, the typeface, the colours, the cards and the way the words arrive. The slides stay the same, so you can change it at any time.

<table>
<tr>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=airmail"><img src="images/airmail.jpg" alt="A white envelope with a red wax seal above the clouds at night"></a><br><b>airmail</b>: A sealed letter over the clouds opens as night turns to dawn.</td>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=circuit"><img src="images/circuit.jpg" alt="A circuit board in the shape of a letter with glowing copper lines"></a><br><b>circuit</b>: A circuit board turns into a paper letter.</td>
</tr>
<tr>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=blueprint"><img src="images/blueprint.jpg" alt="A white-line drawing of a modern house on a blue sheet"></a><br><b>blueprint</b>: A house is drawn, then built.</td>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=watch"><img src="images/watch.jpg" alt="Brass and copper wheels over the dark plate of a watch"></a><br><b>watch</b>: The wheels of a watch come together and run.</td>
</tr>
<tr>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=vinyl"><img src="images/vinyl.jpg" alt="A black record with a blue and cream label on a cream turntable"></a><br><b>vinyl</b>: The needle moves from the first groove to the last.</td>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=deep"><img src="images/deep.jpg" alt="A glowing jellyfish under the surface of the sea"></a><br><b>deep</b>: The camera sinks from daylight into the dark.</td>
</tr>
<tr>
<td width="50%"><a href="https://araltiparmak.github.io/trailer/?film=dojo"><img src="images/dojo.jpg" alt="A red sun over grey ink mountains on white paper"></a><br><b>dojo</b>: Ink mountains, a red sun and a brush circle.</td>
</tr>
</table>

## What you get

- **A folder of plain files.** HTML, CSS and JavaScript, with no build step and no packages. Open it in a browser or put it on any web host.
- **Eight slide types.** Title, title card, numbers, before and after, cards, screenshot, list, and credits that roll.
- **Scenes drawn by code.** Each theme is one WebGL shader, with no video and no image files.
- **It adapts.** Upright phones get their own camera positions, a slow graphics card gets a smaller picture, and reduced motion turns the movement off.
- **A check before you see it.** The agent draws every slide on one sheet and looks for words that are cut off or covered.

The agent keeps your words plain: short facts, no slogans.

Typefaces come from Google Fonts, so they need a connection. The preview sheet needs Chrome on macOS, or `CHROME=/path/to/browser` elsewhere.

## License

[MIT](LICENSE)
