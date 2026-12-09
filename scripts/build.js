import { cp, mkdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const assets = ['index.html', 'src', 'assets', 'players', 'faces'];

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await Promise.all(assets.map(path => cp(new URL(path, root), new URL(path, dist), { recursive: true })));
console.log('Static site built in dist/');
