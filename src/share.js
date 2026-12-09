function text(context, value, x, y, size, color, weight = 700) {
  context.font = weight + ' ' + size + 'px Inter, sans-serif';
  context.fillStyle = color;
  context.fillText(value, x, y);
}

export async function makeScorecard(summary, results) {
  if (document.fonts) await document.fonts.load('800 48px Inter').catch(() => {});
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');

  context.fillStyle = '#112c21';
  context.fillRect(0, 0, 1080, 1080);
  for (let x = 0; x < 1080; x += 180) {
    context.fillStyle = '#ffffff09';
    context.fillRect(x, 0, 90, 1080);
  }
  context.strokeStyle = '#c7dfbc33';
  context.lineWidth = 2;
  context.strokeRect(40, 40, 1000, 1000);
  context.beginPath();
  context.arc(540, 540, 335, 0, Math.PI * 2);
  context.stroke();

  text(context, 'WHO', 84, 149, 52, '#fffef9', 800);
  text(context, 'GOAL.', 226, 149, 52, '#d7f45a', 800);
  text(context, 'GUESS THE PLAYER', 85, 208, 25, '#e7eee2');
  text(context, summary.won ? 'CHALLENGE WON' : 'FULL TIME', 85, 375, 63, '#d7f45a', 800);
  text(context, summary.score + ' / ' + summary.total, 76, 650, 220, '#fffef9', 800);
  text(context, 'PLAYERS GUESSED', 85, 715, 30, '#e7eee2');

  results.forEach(({ correct }, index) => {
    const x = 85 + index * 92;
    context.fillStyle = correct ? '#d7f45a' : '#f5dfd8';
    context.fillRect(x, 795, 72, 72);
    context.textAlign = 'center';
    text(context, correct ? '✓' : '×', x + 36, 844, 37, correct ? '#112c21' : '#782c25');
    context.textAlign = 'start';
  });

  text(context, 'Prove your football IQ.', 85, 977, 31, '#fffef9');
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG could not be generated')), 'image/png');
  });
}

export function downloadScorecard(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'whogoal-scorecard.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
