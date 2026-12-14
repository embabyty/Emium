#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js isn't installed yet. Grab the LTS version from https://nodejs.org then run this again."
  open https://nodejs.org
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "First run — installing Binkx Browse (takes a minute or two)..."
  npm install || exit 1
fi
npm start
