#!/bin/sh
# Rebuilds assets/js/stack-3d.js (scene + three.js) and assets/js/stack-icons.js (logos used in stack.html).
# Needs Node 22+. Run from this folder. Afterwards bump ?v= on the asset links in stack.html.
set -e
HERE=$(pwd); ROOT="$HERE/../.."
D=$(mktemp -d); cp stack-3d.src.js icons.mjs "$D/"; cd "$D"
npm init -y >/dev/null; npm i three@0.187.0 esbuild simple-icons@16.41.0 --silent
npx esbuild stack-3d.src.js --bundle --minify --format=iife --target=es2019 --legal-comments=none \
  --banner:js="/*! RAR86G stack | three.js r187 (c) 2010-2025 three.js authors, MIT License, https://github.com/mrdoob/three.js */" \
  --outfile="$ROOT/assets/js/stack-3d.js"
node icons.mjs "$ROOT/stack.html" "$ROOT/assets/js/stack-icons.js"
