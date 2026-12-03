import { summarizeBatch, type AnalysedGame } from '@/lib/chess/batch-review';
import { parseGame } from '@/lib/chess/core';
import { encodeLink } from '@/lib/chess/links';

export function BatchReviewSummary({games}: {games: AnalysedGame[]}) {
  const summary = summarizeBatch(games);
  return (
    <section className="batch-review-summary" aria-labelledby="batch-review-heading">
      <h3 id="batch-review-heading">Where to start reviewing</h3>
      <p>{summary.games} {summary.games === 1 ? 'game' : 'games'} analysed · {summary.playerMoves} of your moves checked</p>
      <dl className="batch-review-counts">
        <div><dt>Mistakes</dt><dd>{summary.mistakes}</dd></div>
        <div><dt>Blunders</dt><dd>{summary.blunders}</dd></div>
      </dl>
      {summary.turningPoints.length ? (
        <>
          <p>Start with these positions. Before looking at the engine line, ask what your opponent could check, capture, or threaten.</p>
          <ol className="batch-review-points">
            {summary.turningPoints.map(({game, move, opponent}) => {
              const played = `${move.moveNumber}${move.color === 'w' ? '.' : '…'} ${move.played}`;
              const hash = encodeLink({
                section: 'analysis',
                game: parseGame(game.pgn),
                index: move.ply,
                branch: [],
                flip: game.playerColor === 'b',
              });
              return (
                <li key={game.url}>
                  <span><strong>{played}</strong> vs {opponent} · {move.label}</span>
                  <details><summary>Show engine line</summary><p>{move.bestContinuation}</p></details>
                  <a href={hash} target="_blank" rel="noopener noreferrer"
                    aria-label={`Review ${played} vs ${opponent} in a new tab`}>Open on board ↗</a>
                </li>
              );
            })}
          </ol>
        </>
      ) : <p>No clear turning points found. Try a deeper search or a different selection.</p>}
      <p>Up to one position per game, ranked by estimated evaluation loss. These are Stockfish suggestions, not Chess.com ratings.</p>
    </section>
  );
}
