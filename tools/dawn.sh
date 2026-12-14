#!/usr/bin/env bash
# Offline lighting only. Run from the project root with GCC and OpenMP.
# One reproducible random stream per texel lets long renders resume by row.
set -euo pipefail
cd "$(dirname "$0")/.."
dir=.work/dawn
mkdir -p "$dir"
"${CXX:-g++}" -march=native -Ofast -std=c++20 -fopenmp tools/dawn.cpp -o "$dir/radiance"
key=$(cksum "$dir/radiance" | cut -d ' ' -f 1)
mkdir -p "$dir/$key"
for ((j = 0; j < 2048; j += 256)); do
  stem="$dir/$key/$(printf '%04d' "$j")"
  if [[ ! -s "$stem.tile" ]]; then
    "$dir/radiance" 8192 2048 198 3 "$stem.part" "$j" "$((j + 256))"
    mv "$stem.part" "$stem.tile"
  fi
done
cat "$dir/$key"/*.tile >"$dir/8k.raw"
node --input-type=module <<'ENCODE'
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
const raw = { width: 8192, height: 2048, channels: 3 }
const data = await readFile('.work/dawn/8k.raw')
if (data.length !== raw.width * raw.height * raw.channels) throw Error('incomplete radiance field')
await sharp(data, { raw }).webp({quality: 94, smartSubsample: true}).toFile('assets/images/weather49.webp')
ENCODE
