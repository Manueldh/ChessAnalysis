import type { analysedGame } from './export';

export type AnalysedGame = ReturnType<typeof analysedGame>;
type Move = AnalysedGame['moves'][number];
export type TurningPoint = { game: AnalysedGame; move: Move; opponent: string };

export function summarizeBatch(games: AnalysedGame[]) {
  let playerMoves = 0;
  let blunders = 0;
  let mistakes = 0;
  const candidates: TurningPoint[] = [];

  for (const game of games) {
    let candidate: Move | undefined;
    for (const move of game.moves) {
      if (move.color !== game.playerColor || move.label === 'Pending') continue;
      playerMoves++;
      if (move.label === 'Blunder') blunders++;
      else if (move.label === 'Mistake') mistakes++;
      else continue;

      // A change in the length of an already forced loss isn't a turning point.
      const wasAlreadyMated = move.before.mate !== undefined &&
        (game.playerColor === 'w' ? move.before.score < 0 : move.before.score > 0);
      if (wasAlreadyMated || !move.bestContinuation) continue;
      if (!candidate || move.loss > candidate.loss) candidate = move;
    }
    if (candidate) {
      const opponent = game.headers[game.playerColor === 'w' ? 'Black' : 'White'];
      candidates.push({ game, move: candidate, opponent: opponent || 'Unknown opponent' });
    }
  }

  return {
    games: games.length,
    playerMoves,
    blunders,
    mistakes,
    turningPoints: candidates.sort((a, b) => b.move.loss - a.move.loss).slice(0, 3),
  };
}
