import { answerMode, createDeck, isCorrectGuess, normalizeName, summarize, tiers, winningScore } from './game.js';
import { downloadScorecard, makeScorecard } from './share.js';

const game = document.querySelector('#game');
let catalog = [];
let deck = [];
let results = [];
let index = 0;

for (const name of ['rules', 'credits']) {
  document.querySelector('#open-' + name).addEventListener('click', () => {
    document.querySelector('#' + name + '-dialog').showModal();
  });
}

function progress(current = -1) {
  const list = document.createElement('ol');
  list.className = 'steps';
  list.setAttribute('aria-label', 'Round progress');
  tiers.forEach((_, roundIndex) => {
    const item = document.createElement('li');
    const result = results[roundIndex];
    const active = roundIndex === current;
    item.className = 'step';
    let label = 'upcoming';
    if (result) {
      item.classList.add(result.correct ? 'correct' : 'wrong');
      label = result.correct ? 'correct' : 'incorrect';
    } else if (active) {
      item.classList.add('current');
      label = 'in progress';
    }
    if (active) item.setAttribute('aria-current', 'step');
    const number = String(roundIndex + 1);
    item.setAttribute('aria-label', 'Round ' + number + ', ' + label);
    item.textContent = result ? (result.correct ? '✓' : '×') : number;
    list.append(item);
  });
  return list;
}

function renderRound(moveFocus = false) {
  const { player, options } = deck[index];
  const choice = answerMode(index) === 'choice';
  game.innerHTML = `
    <section class="game-shell" aria-labelledby="round-title">
      <div class="scorebar">
        <div><span class="micro">Round</span><strong id="round-count"></strong></div>
        <div class="progress-slot"></div>
        <div class="score-count"><span class="micro">Correct</span><strong id="live-score" aria-live="polite"></strong></div>
      </div>
      <div class="round-grid">
        <figure class="portrait">
          <div class="portrait-frame">
            <img alt="Mystery football player">
            <p class="photo-fallback" hidden></p>
          </div>
          <figcaption>Player ${String(index + 1).padStart(2, '0')}</figcaption>
        </figure>
        <div class="answer-panel">
          <div class="round-tags"><span class="micro difficulty ${player.difficulty}">${player.difficulty}</span><span class="micro mode-label">${choice ? 'Multiple choice' : 'Written answer'}</span></div>
          <h2 id="round-title" tabindex="-1">Who is this?</h2>
          <p class="prompt">${choice ? 'Pick the right player from the four options.' : 'Type the player’s name to lock in your guess.'}</p>
          <div id="answer-slot"></div>
          <div class="feedback" role="status"></div>
          <button class="primary next" type="button" hidden>${index === tiers.length - 1 ? 'See my result' : 'Next player'} <span aria-hidden="true">→</span></button>
          <p class="hint">${choice ? 'Get five right to win.' : 'Surnames, known nicknames and small typos are accepted.'}</p>
        </div>
      </div>
    </section>`;

  const heading = game.querySelector('h2');
  const slot = game.querySelector('#answer-slot');
  const img = game.querySelector('img');
  const score = game.querySelector('#live-score');
  const next = game.querySelector('.next');
  const fallback = game.querySelector('.photo-fallback');
  const caption = game.querySelector('figcaption');

  img.addEventListener('error', () => {
    img.hidden = true;
    fallback.textContent = [player.nationality, player.position, player.clubs[0]].join(' · ');
    fallback.hidden = false;
  }, { once: true });
  if (player.portrait.focus) img.style.setProperty('--focus', player.portrait.focus);
  img.src = new URL('../faces/' + player.portrait.file, import.meta.url);

  game.querySelector('#round-count').innerHTML = String(index + 1).padStart(2, '0') + ' <span>/ ' + tiers.length + '</span>';
  function updateProgress() {
    score.innerHTML = summarize(results).score + ' <span>/ ' + tiers.length + '</span>';
    game.querySelector('.progress-slot').replaceChildren(progress(index));
  }
  updateProgress();
  next.addEventListener('click', () => {
    index++;
    if (index === tiers.length) renderResult();
    else renderRound(true);
  });

  function grade(correct, submitted) {
    if (results.length !== index) return;
    results.push({ player, correct, submitted });
    img.alt = 'Portrait of ' + player.name;
    caption.textContent = player.name;
    game.querySelectorAll('.option').forEach(button => {
      button.disabled = true;
      if (button.dataset.player === player.id) button.classList.add('is-correct');
      if (!correct && button.dataset.player === submitted) button.classList.add('is-wrong');
    });
    slot.querySelectorAll('input, button').forEach(control => { control.disabled = true; });

    const message = document.createElement('strong');
    message.className = correct ? '' : 'miss';
    message.textContent = correct ? 'Correct!' : 'Missed. It was ' + player.name + '.';
    const details = document.createElement('p');
    details.textContent = [player.nationality, player.position, player.clubs.join(' / ')].join(' · ');
    game.querySelector('.feedback').replaceChildren(message, details);
    updateProgress();
    next.hidden = false;
    next.focus();
  }

  if (choice) {
    slot.className = 'options';
    options.forEach((option, i) => {
      const button = document.createElement('button');
      const letter = document.createElement('span');
      letter.textContent = 'ABCD'[i];
      letter.setAttribute('aria-hidden', 'true');
      button.type = 'button';
      button.className = 'option';
      button.dataset.player = option.id;
      button.append(letter, option.name);
      button.addEventListener('click', () => grade(option.id === player.id, option.id));
      slot.append(button);
    });
  } else {
    slot.innerHTML = `
      <form class="answer-form">
        <label for="player-guess">Player name</label>
        <input id="player-guess" name="guess" placeholder="Enter a player name" maxlength="80" required autocomplete="off" spellcheck="false">
        <button class="primary" type="submit" disabled>Submit guess <span aria-hidden="true">→</span></button>
      </form>`;
    const input = slot.querySelector('input');
    const button = slot.querySelector('button');
    input.addEventListener('input', () => { button.disabled = !normalizeName(input.value); });
    slot.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      if (!normalizeName(input.value)) return;
      grade(isCorrectGuess(input.value, player.id, catalog), input.value.trim());
    });
  }
  game.setAttribute('aria-busy', 'false');
  if (moveFocus) {
    heading.focus({ preventScroll: true });
    if (matchMedia('(max-width: 650px)').matches) game.scrollIntoView({ block: 'start' });
  }
}

function renderResult() {
  const summary = summarize(results);
  game.innerHTML = `
    <section class="game-shell" aria-labelledby="result-title">
      <div class="result">
        <span class="micro">10 rounds complete</span>
        <h2 id="result-title" tabindex="-1">${summary.won ? 'Challenge won!' : 'Full time'}</h2>
        <p class="final-score">${summary.score} <span>/ ${summary.total}</span></p>
        <p class="result-copy">${summary.won ? 'You reached the five-player target.' : 'Get ' + winningScore + ' right to win. Give it another shot.'}</p>
        <div class="result-progress"></div>
        <div class="result-actions">
          <button class="primary" type="button" id="share-score" hidden>Share result</button>
          <button class="primary" type="button" id="download-score" disabled>Download PNG</button>
          <button class="secondary" type="button" id="replay">Play again</button>
        </div>
        <p class="share-status" role="status"></p>
      </div>
      <details class="recap"><summary>Review the players</summary><ol></ol></details>
    </section>`;

  const recap = game.querySelector('.recap ol');
  results.forEach(({ player, correct, submitted }, i) => {
    const row = document.createElement('li');
    const detail = document.createElement('span');
    const selection = answerMode(i) === 'choice' ? catalog.find(entry => entry.id === submitted)?.name : submitted;
    row.append(player.name);
    detail.textContent = correct ? ' · Correct' : ' · You guessed ' + selection;
    row.append(detail);
    recap.append(row);
  });
  game.querySelector('.result-progress').append(progress());
  game.querySelector('h2').focus();
  game.querySelector('#replay').addEventListener('click', () => start(true));

  const share = game.querySelector('#share-score');
  const download = game.querySelector('#download-score');
  const status = game.querySelector('.share-status');

  makeScorecard(summary, results).then(blob => {
    const file = new File([blob], 'whogoal-scorecard.png', { type: 'image/png' });
    download.disabled = false;
    download.addEventListener('click', () => {
      downloadScorecard(blob);
      status.textContent = 'PNG ready to share.';
    });
    if (navigator.canShare?.({ files: [file] })) {
      share.hidden = false;
      share.addEventListener('click', async () => {
        try {
          await navigator.share({ title: 'WhoGoal', files: [file] });
          status.textContent = 'Scorecard shared.';
        } catch (error) {
          if (error.name !== 'AbortError') {
            downloadScorecard(blob);
            status.textContent = 'Attach the downloaded PNG to share it.';
          }
        }
      });
    }
  }).catch(() => {
    status.textContent = 'Could not create the scorecard.';
  });
}

function start(moveFocus) {
  deck = createDeck(catalog);
  results = [];
  index = 0;
  renderRound(moveFocus);
}

function renderCredits() {
  const list = document.querySelector('#credits-list');
  for (const { name, portrait } of [...catalog].sort((a, b) => a.name.localeCompare(b.name))) {
    const item = document.createElement('li');
    const source = document.createElement('a');
    const license = document.createElement('a');
    source.href = portrait.source;
    source.textContent = name;
    license.href = portrait.licenseUrl;
    license.textContent = portrait.license;
    item.append(source, ' — ' + portrait.author + ' · ', license, ' · ' + portrait.changes);
    list.append(item);
  }
}

try {
  const response = await fetch(new URL('../players/players.json', import.meta.url));
  if (!response.ok) throw new Error('Player catalog could not load');
  catalog = await response.json();
  renderCredits();
  start(false);
} catch {
  game.setAttribute('aria-busy', 'false');
  game.innerHTML = '<p class="loading" role="alert">Couldn’t load the lineup. <button class="text-button" type="button">Try again</button></p>';
  game.querySelector('button').addEventListener('click', () => location.reload());
}
