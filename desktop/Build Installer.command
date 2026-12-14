#!/bin/bash
cd "$(dirname "$0")" || exit 1
if [ ! -d node_modules ]; then
  echo "First build — installing Binkx Browse dependencies (takes a minute or two)..."
  npm install || exit 1
fi
npm run dist:mac || exit 1
echo
echo "Done! Your DMG is in the dist folder."
open dist
