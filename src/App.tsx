import "./App.css";
import { useEffect, useState } from "react";
import { Header, Game, Footer } from "./components/index";
import { newRound, play, restore, storageKey } from "./game";

function App() {
  const [game, setGame] = useState(() => restore((key) => localStorage.getItem(key)));
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(game));
    } catch {
      setTemporary(true);
    }
  }, [game]);

  return (
    <>
      <Header played={game.played} />
      <main>
        <Game
          board={game.board}
          onMove={(index) => setGame((old) => play(old, index))}
          onReset={() => setGame((old) => newRound(old.played))}
        />
        {temporary && <p role="status">Storage unavailable. This game lasts until you leave.</p>}
      </main>
      <Footer />
    </>
  );
}

export default App;
