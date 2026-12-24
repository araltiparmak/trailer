#!/usr/bin/env bash
# Lint the script, then open the demo in every theme: its shader must compile and draw. Last, draw the preview sheet.
# CI runs this. Needs Chrome: CHROME=/path/to/browser when it is not on the PATH.
set -euo pipefail
cd "$(dirname "$0")/.."

shellcheck scripts/*.sh skills/trailer/scripts/*.sh

CHROME="${CHROME:-$(command -v google-chrome || command -v chromium)}"; export CHROME
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
fail=0
themes="$(node -e 'const fs = require("fs"); console.log(new Function(fs.readFileSync("skills/trailer/deck/scenes.js", "utf8") + "; return Object.keys(SCENES)")().join("\n"))')"
for theme in $themes; do
  # Chrome draws WebGL without a graphics card, as on a CI runner, only with the swiftshader flag.
  "$CHROME" --headless --enable-unsafe-swiftshader --force-prefers-reduced-motion --virtual-time-budget=4000 --enable-logging=stderr \
    --dump-dom "file://$PWD/index.html?film=$theme" > "$tmp/page.html" 2> "$tmp/log.txt" || true   # judged by the page
  # film.js sets the canvas size when it draws, and hides the canvas when the shader does not link.
  canvas="$(grep -o '<canvas id="scene"[^>]*>' "$tmp/page.html" || true)"
  if grep -q "data-film=\"$theme\"" "$tmp/page.html" && [[ "$canvas" == *' width='* && "$canvas" != *' hidden'* ]] &&
    ! grep -q Uncaught "$tmp/log.txt"; then
    echo "ok    $theme"
  else
    echo "FAIL  $theme: the scene was not drawn"; grep -iE 'CONSOLE|webgl' "$tmp/log.txt" || true; fail=1
  fi
done

skills/trailer/scripts/preview.sh index.html "$tmp/sheet.png" > /dev/null
echo "ok    preview sheet"
exit "$fail"
