#!/bin/sh
# Cloudflare Pages build command (output directory: dist). Copies everything the site serves into dist/ and leaves the
# working files out (i18n/ sources, data/ (the old reading generators' and the quote gate's sources), scripts/, tests/,
# functions/ — Pages builds Functions from functions/ at the root).
set -e
rm -rf dist
mkdir dist
tar --exclude=./dist --exclude=./.git --exclude=./.github --exclude=./node_modules --exclude='*/node_modules' \
    --exclude=./functions --exclude=./data --exclude=./i18n --exclude=./scripts --exclude=./tests --exclude=./grok-handoff \
    -cf - . | tar -xf - -C dist
# The reading pages are at 12stepreflections.com: none ship here, and links to them go there.
node scripts/readings-moved.js dist
# The one header (rs-shell/), as data for the map and online pages' servers (meeting-finder reads it)
node rs-shell/build.cjs dist/rs-shell/shell.json
# and its fill-in, for meeting-finder's check that its copy (server/rs-render.cjs) is this one
cp rs-shell/render.cjs dist/rs-shell/render.cjs
echo "pages-dist: $(find dist -type f | wc -l) files in dist/"
