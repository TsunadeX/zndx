// Encrypts the launcher download link with the Beta Tester Pass and writes it into downloads.html.
// Usage: BETA_PASS='...' node tools/lock-download.mjs https://github.com/.../Raw-Launcher-Setup-x.y.z.exe
// The pass itself must never be committed: this repository is public.
import { readFileSync, writeFileSync } from 'node:fs';
const pass = process.env.BETA_PASS, url = process.argv[2];
if (!pass || !url) { console.error("Usage: BETA_PASS='...' node tools/lock-download.mjs <download url>"); process.exit(1); }
const file = new URL('../downloads.html', import.meta.url), enc = new TextEncoder(), c = globalThis.crypto;
const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const base = await c.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(url)));
const blob = [salt, iv, data].map(b => Buffer.from(b).toString('base64')).join('.');
const html = readFileSync(file, 'utf8');
if (!/data-lock="[^"]*"/.test(html)) { console.error('No data-lock attribute found in downloads.html'); process.exit(1); }
writeFileSync(file, html.replace(/data-lock="[^"]*"/, `data-lock="${blob}"`));
console.log('downloads.html updated');
