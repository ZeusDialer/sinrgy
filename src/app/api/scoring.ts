export function scoreLikertAnswer(value: number, inverted = false, maxScale = 5): number {
  let v = Number(value);
  if (inverted) {
    v = (maxScale + 1) - v;
  }
  return v;
}

export function scoreMultipleChoice(answerIndex: number, options: { text: string; correct?: boolean }[]): number {
  if (!Array.isArray(options)) return 0;
  const opt = options[answerIndex];
  return opt && opt.correct ? 1 : 0;
}

export function normalizeScore(pointsSum: number, maxPossible: number): number {
  if (maxPossible === 0) return 0;
  return (pointsSum / maxPossible) * 100;
}
