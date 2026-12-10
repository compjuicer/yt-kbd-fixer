#!/bin/sh
set -e
cd "$(dirname "$0")"
v=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
mkdir -p build
out="build/yt-kbd-fixer-$v.xpi"
rm -f "$out"
zip -q "$out" manifest.json common.js content.js options.html options.js
echo "$out"
