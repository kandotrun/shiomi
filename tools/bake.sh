#!/bin/sh
set -eu
mkdir -p .work
lib="$PWD/.work/external/root/usr/lib/x86_64-linux-gnu"
export LD_LIBRARY_PATH="$lib" OMP_NUM_THREADS=${OMP_NUM_THREADS:-14}
if [ ! -x .work/light ] || [ tools/light.cpp -nt .work/light ] || [ tools/glossy.hpp -nt .work/light ]; then
 g++ -std=c++20 -O3 -march=native -fopenmp -I.work/external/root/usr/include tools/light.cpp -L"$lib" -lembree4 -Wl,-rpath-link,"$lib" -o .work/light
fi
if [ "$1" != "--compile" ]; then
 node tools/plates.mjs
 node tools/bake.mjs "$@"
fi
