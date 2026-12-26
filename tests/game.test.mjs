import assert from "node:assert/strict";
import { test } from "node:test";
import { newRound, play, restore, result, storageKey } from "../src/game.ts";

test("all legal games end once and only once", () => {
  const ends = { X: 0, O: 0, draw: 0 };
  function visit(state) {
    const { finished, winner } = result(state.board);
    assert.equal(state.played, finished ? 1 : 0);
    if (finished) {
      ends[winner ?? "draw"]++;
      assert.equal(play(state, 8), state);
      return;
    }
    for (let i = 0; i < 9; i++) {
      if (!state.board[i]) visit(play(state, i));
    }
  }
  visit(newRound());
  assert.deepEqual(ends, { X: 131184, O: 77904, draw: 46080 });
});

test("invalid moves and reloading a draw never double count", () => {
  const game = [0, 1, 2, 4, 3, 5, 7, 6, 8].reduce(play, newRound(2));
  assert.equal(game.played, 3);
  assert.equal(result(game.board).winner, null);
  assert.equal(play(game, -1), game);
  assert.deepEqual(restore(key => key === storageKey ? JSON.stringify(game) : null), game);
});

test("restore legacy games without trusting invalid or inaccessible storage", () => {
  const old = { board: '["X",null,null,null,null,null,null,null,null]', gameCount: "5" };
  assert.deepEqual(restore(k => old[k] ?? null), play(newRound(5), 0));
  assert.deepEqual(restore(() => "{"), newRound());
  assert.deepEqual(restore(() => { throw Error("disabled"); }), newRound());
  assert.deepEqual(restore(() => JSON.stringify({ board: ["X","X","X","O","O","O",null,null,null] })), newRound());
});
