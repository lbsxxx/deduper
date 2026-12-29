import * as fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const n = buf.length;

// Open-addressing table of the lines kept so far (seen from the end, so the
// first sighting of a line is its last occurrence). Each slot holds the
// line's hash, its length, and where its kept copy sits in the output tail.
let cap = 1024;
while (cap < n / 4 && cap < 4194304) cap *= 2;
let mask = cap - 1;
let hashes = new Uint32Array(cap);
let starts = new Int32Array(cap); // kept copy position + 1; 0 = empty
let lens = new Int32Array(cap);
let kept = 0;

let write = n;
let pos = n;
while (pos > 0) {
  const start = buf.lastIndexOf(10, pos - 2) + 1;
  const len = pos - 1 - start;
  let h = 2166136261 ^ len;
  for (let i = start; i < start + len; i++) {
    h = Math.imul(h ^ buf[i], 16777619);
  }
  h = (h ^ (h >>> 13)) >>> 0;
  let slot = h & mask;
  let seen = false;
  while (starts[slot] !== 0) {
    if (hashes[slot] === h && lens[slot] === len) {
      const s = starts[slot] - 1;
      let same = true;
      for (let i = 0; i < len; i++) {
        if (buf[s + i] !== buf[start + i]) { same = false; break; }
      }
      if (same) { seen = true; break; }
    }
    slot = (slot + 1) & mask;
  }
  if (!seen) {
    write -= len + 1;
    buf.copyWithin(write, start, pos);
    hashes[slot] = h;
    starts[slot] = write + 1;
    lens[slot] = len;
    if (++kept > cap * 0.7) {
      const oldH = hashes, oldS = starts, oldL = lens;
      cap *= 2;
      mask = cap - 1;
      hashes = new Uint32Array(cap);
      starts = new Int32Array(cap);
      lens = new Int32Array(cap);
      for (let i = 0; i < oldS.length; i++) {
        if (oldS[i] === 0) continue;
        let s2 = oldH[i] & mask;
        while (starts[s2] !== 0) s2 = (s2 + 1) & mask;
        hashes[s2] = oldH[i];
        starts[s2] = oldS[i];
        lens[s2] = oldL[i];
      }
    }
  }
  pos = start;
}

fs.writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', buf.subarray(write));
