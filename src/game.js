export const tiers = ['easy', 'easy', 'medium', 'medium', ...Array(6).fill('hard')];
export const winningScore = 5;

function shuffle(items, random) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function answerMode(index) {
  return index < 3 ? 'choice' : 'text';
}

export function createDeck(catalog, random = Math.random) {
  const pools = Object.fromEntries(['easy', 'medium', 'hard'].map(difficulty => [
    difficulty, catalog.filter(player => player.difficulty === difficulty),
  ]));
  const queue = Object.fromEntries(Object.entries(pools).map(([difficulty, players]) => [
    difficulty, shuffle(players, random),
  ]));
  return tiers.map((difficulty, index) => {
    const player = queue[difficulty].pop();
    const options = answerMode(index) === 'choice'
      ? shuffle([player, ...shuffle(pools[difficulty].filter(option => option.id !== player.id), random).slice(0, 3)], random)
      : [];
    return { player, options };
  });
}

export function normalizeName(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

function spellingDistance(guess, alias) {
  const rows = Array.from({ length: guess.length + 1 }, (_, i) => [i]);
  rows[0] = Array.from({ length: alias.length + 1 }, (_, j) => j);
  for (let i = 1; i <= guess.length; i++) {
    for (let j = 1; j <= alias.length; j++) {
      const substitution = guess[i - 1] === alias[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + substitution);
      if (i > 1 && j > 1 && guess[i - 1] === alias[j - 2] && guess[i - 2] === alias[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[guess.length][alias.length];
}

export function isCorrectGuess(answer, expectedId, catalog) {
  const guess = normalizeName(answer);
  if (!guess || guess.length > 80) return false;

  const candidates = catalog.map(player => {
    const aliases = [player.name, ...player.aliases].map(normalizeName);
    const distance = Math.min(...aliases.map(alias => {
      if (alias === guess) return 0;
      const size = Math.min(guess.length, alias.length);
      const tolerance = size >= 9 ? 2 : size >= 5 ? 1 : 0;
      if (!tolerance || Math.abs(alias.length - guess.length) > tolerance) return Infinity;
      const edits = spellingDistance(guess, alias);
      return edits <= tolerance ? edits : Infinity;
    }));
    return { id: player.id, distance };
  });

  const best = Math.min(...candidates.map(candidate => candidate.distance));
  if (!Number.isFinite(best)) return false;
  const closest = candidates.filter(candidate => candidate.distance === best);
  return closest.length === 1 && closest[0].id === expectedId;
}

export function summarize(results) {
  const score = results.filter(round => round.correct).length;
  const complete = results.length === tiers.length;
  return { score, total: tiers.length, complete, won: complete && score >= winningScore };
}
