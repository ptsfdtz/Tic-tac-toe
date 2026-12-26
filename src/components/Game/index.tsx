import { FaX, FaRegCircle } from "react-icons/fa6";
import { result, type Cell } from "../../game";
import style from "./style.module.css";

interface GameProps {
  board: Cell[];
  onMove: (index: number) => void;
  onReset: () => void;
}

export function Game({ board, onMove, onReset }: GameProps) {
  const { winner, line, turn, finished } = result(board);
  const status = winner ? `Winner: ${winner}` : finished ? "Draw" : `Next Player: ${turn}`;

  return (
    <div className={style.game}>
      <h2 aria-live="polite">{status}</h2>
      <div className={style.board} role="group" aria-label="Board">
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            className={`${style.cell} ${cell === "X" ? style.xCell : cell === "O" ? style.oCell : ""} ${line?.includes(index) ? style.winning : ""}`}
            disabled={finished || !!cell}
            aria-label={`Square ${index + 1}, ${cell ?? "empty"}`}
            onClick={() => onMove(index)}
          >
            {cell === "X" && <FaX className={style.icon} aria-hidden="true" />}
            {cell === "O" && <FaRegCircle className={style.icon} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <button type="button" className={style.reset} onClick={onReset} disabled={board.every((cell) => !cell)}>
        {finished ? "Play again" : "Restart"}
      </button>
    </div>
  );
}
