import {strict as assert} from 'node:assert';
import {summarizeBatch, type AnalysedGame} from '../lib/chess/batch-review';
import {DEMO, parseGame, uci, type Evaluation} from '../lib/chess/core';
import {analysedGame} from '../lib/chess/export';
import {decodeLink, encodeLink} from '../lib/chess/links';

const parsed = parseGame(DEMO);
const game = {id:'demo',pgn:DEMO,white:'You',black:'Practice opponent',whiteResult:'resigned',blackResult:'win',time:'rapid',date:1794744000};
const evals = Object.fromEntries(parsed.fens.map((_, i) => {
  const best = i === 0 ? 'd2d4' : parsed.moves[i] ? uci(parsed.moves[i]) : '';
  return [i, {best, depth:10, lines:[{depth:10,rank:1,score:i === 0 ? 350 : 0,pv:best ? [best] : []}]} satisfies Evaluation];
}));
const demo = analysedGame(game,'you',evals);
const summary = summarizeBatch([demo]);
assert.equal(summary.games,1);
assert.equal(summary.playerMoves,7);
assert.equal(summary.blunders,1);
assert.equal(summary.mistakes,0);
assert.deepEqual(summary.turningPoints.map(({move,opponent}) => [move.played,move.bestContinuation,opponent]),[['e4','1.d4','Practice opponent']]);
const white = demo.moves[0];
const black = demo.moves[1];
const fixture = (id: string, playerColor: 'w' | 'b', moves: AnalysedGame['moves']): AnalysedGame =>
  ({...demo,url:id,playerColor,moves});
const mixed = summarizeBatch([
  fixture('first','w',[{...white,loss:320},{...white,ply:3,loss:470},{...black,label:'Blunder',loss:900}]),
  fixture('second','b',[{...black,label:'Mistake',loss:200,bestContinuation:'1…c5'}]),
  fixture('third','w',[{...white,loss:650}]),
  fixture('fourth','w',[{...white,loss:310}]),
  fixture('already lost','w',[{...white,loss:900,before:{...white.before,score:-99000,mate:-10}}]),
  fixture('no engine line','w',[{...white,loss:1000,bestContinuation:''}]),
]);
assert.equal(mixed.blunders,6);
assert.equal(mixed.mistakes,1);
assert.deepEqual(mixed.turningPoints.map(({game,move}) => [game.url,move.ply]),[['third',1],['first',3],['fourth',1]]);
assert.equal(summarizeBatch([fixture('second','b',[{...black,label:'Mistake',loss:200,bestContinuation:'1…c5'}])]).turningPoints[0].opponent,'You');
const link = decodeLink(encodeLink({game:parsed,section:'analysis',index:black.ply,branch:[],flip:true}));
assert.equal(link.index,2);
assert.equal(link.flip,true);
assert.equal(link.game.fens[link.index],black.fenAfter);
assert.equal(summarizeBatch([]).turningPoints.length,0);
console.log('PASS: player-only counts, diverse turning points, forced-loss filtering, board links and empty state');
