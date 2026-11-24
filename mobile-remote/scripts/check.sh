#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
npm run check
npm test
node scripts/bootstrap.mjs --check
printf '%s\n' 'Node/Gateway tests and fork checksums passed. Flutter tests require Flutter 3.47.7 and DSH_TEST_FONT_DIR; see docs/VALIDATION.md.'
