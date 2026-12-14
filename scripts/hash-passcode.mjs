#!/usr/bin/env node
// Usage: node scripts/hash-passcode.mjs "MyPasscode"
// Prints the hash to paste into public/js/data.js (GUESTS[...].hash).
// Must stay identical to hashPasscode() in public/js/app.js.
export function hashPasscode(input) {
  const str = String(input).trim().toLowerCase();
  let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}
if (process.argv[2]) console.log(hashPasscode(process.argv[2]));
