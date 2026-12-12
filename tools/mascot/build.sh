#!/bin/sh
# Rebuilds assets/js/mascot-3d.js from mascot-3d.src.js (needs Node). Run from this folder.
set -e
D=$(mktemp -d); cp mascot-3d.src.js "$D/"; cd "$D"
npm init -y >/dev/null; npm i three@0.187.0 esbuild --silent
npx esbuild mascot-3d.src.js --bundle --minify --format=iife --target=es2019 --legal-comments=none \
  --banner:js="/*! RAR86G mascot | three.js r187 (c) 2010-2025 three.js authors, MIT License, https://github.com/mrdoob/three.js */" \
  --outfile="$OLDPWD/../../assets/js/mascot-3d.js"
