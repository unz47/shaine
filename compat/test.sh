#!/bin/sh
set -e
cd "$(dirname "$0")"
mkdir -p out
npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --jsx react-jsx --module esnext --moduleResolution bundler --target es2022 types-check.tsx
for x in shadcn daisy hero; do npx tailwindcss -i tw-$x.css -o out/tw-$x.css; done
python3 core.py
for ATTR in short data; do
export ATTR
echo "== $ATTR"
node build.mjs
python3 run.py "$@"
done
