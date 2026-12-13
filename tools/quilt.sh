#!/bin/bash
set -euo pipefail
g++ -O3 -ffast-math -fopenmp -march=native -std=c++20 tools/drape.cpp -o .work/drape
.work/drape > .work/quilt.raw
cat >src/place/drapes.js <<'SH'
/* tools/quilt.sh. Solved in metres. A one-unit integer interval is 62.5 µm. */
export const width=80,height=72
const data=new Int16Array(Uint8Array.from(atob(
SH
echo "'$(base64 -w0 .work/quilt.raw)'" >>src/place/drapes.js
cat >>src/place/drapes.js <<'SH'
),c=>c.charCodeAt(0)).buffer)
export function point(id,i,j){
 const k=((73*id+j)*81+i)*3
 return [data[k]/16000,data[k+1]/16000,data[k+2]/16000]
}
SH
