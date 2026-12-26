export type Cell = "X" | "O" | null;
export type GameState = { board: Cell[]; played: number };
export const storageKey = "tic-tac-toe:v1";
const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function newRound(played = 0): GameState {
  return { board: Array(9).fill(null), played };
}

export function result(board: Cell[]) {
  const line = lines.find(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  );
  const winner = line ? board[line[0]] : null;
  const free = board.filter((cell) => cell === null).length;
  const turn: Cell = free % 2 === 1 ? "X" : "O";
  return { line, winner, turn, finished: !!winner || free === 0 };
}

export function play(state: GameState, index: number): GameState {
  const { board, played } = state;
  const current = result(board);
  if (!Number.isInteger(index) || board[index] !== null || current.finished) return state;
  const next = board.slice();
  next[index] = current.turn;
  return { board: next, played: played + Number(result(next).finished) };
}

function validBoard(board: unknown): board is Cell[] {
  if (!Array.isArray(board) || board.length !== 9 ||
      board.some((c) => c !== "X" && c !== "O" && c !== null)) return false;
  const lead = board.filter((c) => c === "X").length - board.filter((c) => c === "O").length;
  if (lead !== 0 && lead !== 1) return false;
  const wins = lines.filter(([a, b, c]) => board[a] && board[a] === board[b] && board[b] === board[c]);
  return wins.every(([i]) => board[i] === (lead === 1 ? "X" : "O"));
}

export function restore(read: (key: string) => string | null): GameState {
  try {
    const raw = read(storageKey);
    const data = raw === null
      ? { board: JSON.parse(read("board") ?? "null"), played: Number(read("gameCount")) }
      : JSON.parse(raw);
    const played = Number.isSafeInteger(data?.played) && data.played >= 0 ? data.played : 0;
    return validBoard(data?.board) ? { board: data.board, played } : newRound(played);
  } catch {
    return newRound();
  }
}
