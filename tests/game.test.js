import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createDeck, answerMode, isCorrectGuess, normalizeName, summarize, tiers } from '../src/game.js';

const catalog = JSON.parse(await readFile(new URL('../players/players.json', import.meta.url)));

test('a deck contains ten unique players in the required difficulty order', () => {
  const deck = createDeck(catalog);
  assert.deepEqual(deck.map(round => round.player.difficulty), tiers);
  assert.equal(new Set(deck.map(round => round.player.id)).size, 10);
  deck.forEach(({ player, options }, index) => {
    assert.equal(answerMode(index), index < 3 ? 'choice' : 'text');
    assert.equal(options.length, index < 3 ? 4 : 0);
    if (index < 3) {
      assert.equal(options.filter(option => option.id === player.id).length, 1);
      assert.equal(new Set(options.map(option => option.id)).size, 4);
      assert.ok(options.every(option => option.difficulty === player.difficulty));
    }
  });
});

test('typed answers accept aliases, accents, punctuation and small typos', () => {
  for (const [id, answer] of [
    ['cristiano-ronaldo', '  CR7! '], ['luka-modric', 'Luka Modric'],
    ['juan-roman-riquelme', 'Riquleme'], ['son-heung-min', 'Heung-min Son'],
    ['santi-cazorla', 'Sanit Cazrola'], ['kylian-mbappe', 'Mbbappé'],
  ]) {
    assert.equal(isCorrectGuess(answer, id, catalog), true, answer);
  }
});

test('typed answers reject fragments, empty input and other exact identities', () => {
  for (const answer of ['Crist', ' ', 'Lionel Messi', 'CR8']) {
    assert.equal(isCorrectGuess(answer, 'cristiano-ronaldo', catalog), false, answer);
  }
  assert.equal(isCorrectGuess('Neymar Mbappe', 'kylian-mbappe', catalog), false);
});

test('a guess equally close to two players is rejected', () => {
  const similar = [{ id: 'a', name: 'Martin', aliases: [] }, { id: 'b', name: 'Marten', aliases: [] }];
  assert.equal(isCorrectGuess('Marton', 'a', similar), false);
  assert.equal(isCorrectGuess('Marton', 'b', similar), false);
  assert.equal(isCorrectGuess('Marten', 'a', similar), false);
});

test('five correct wins after ten rounds', () => {
  const results = Array.from({ length: 10 }, (_, i) => ({ correct: i < 5 }));
  assert.deepEqual(summarize(results.slice(0, 5)), { score: 5, total: 10, complete: false, won: false });
  assert.deepEqual(summarize(results), { score: 5, total: 10, complete: true, won: true });
  results[0].correct = false;
  assert.deepEqual(summarize(results), { score: 4, total: 10, complete: true, won: false });
});

test('every player has a local portrait and recorded source and license', async () => {
  assert.equal(catalog.length, 200);
  assert.equal(new Set(catalog.map(player => player.id)).size, catalog.length);
  const filenames = catalog.map(player => player.portrait.file).sort();
  assert.deepEqual((await readdir(new URL('../faces/', import.meta.url))).sort(), filenames);
  for (const [tier, count] of [['easy', 24], ['medium', 70], ['hard', 106]]) {
    assert.equal(catalog.filter(player => player.difficulty === tier).length, count);
  }
  const aliasOwners = new Map();
  for (const player of catalog) {
    for (const name of [player.name, ...player.aliases]) {
      const alias = normalizeName(name);
      assert.ok(alias);
      assert.equal(aliasOwners.get(alias) ?? player.id, player.id, name);
      aliasOwners.set(alias, player.id);
    }
    assert.ok(player.nationality && player.position && player.birthYear && player.clubs.length);
    assert.match(player.profile, /^https:\/\/en\.wikipedia\.org\/wiki\//);
    assert.match(player.portrait.source, /^https:\/\/commons\.wikimedia\.org\//);
    assert.ok(player.portrait.license && player.portrait.author && player.portrait.licenseUrl);
    const photo = await readFile(new URL('../faces/' + player.portrait.file, import.meta.url));
    assert.equal(photo.subarray(0, 4).toString(), 'RIFF');
    assert.equal(photo.subarray(8, 12).toString(), 'WEBP');
  }
});
