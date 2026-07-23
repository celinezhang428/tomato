import { useGameState } from './hooks/useGameState';
import { PetDisplay } from './components/PetDisplay';
import { StatBar } from './components/StatBar';
import { ActionButtons } from './components/ActionButtons';
import { GameOverScreen } from './components/GameOverScreen';
import './App.css';

function App() {
  const { state, startGame, performAction } = useGameState();

  if (!state.gameStarted) {
    return (
      <div className="start-screen">
        <div className="start-card">
          <div className="start-egg">🥚</div>
          <h1 className="start-title">电子宠物</h1>
          <p className="start-subtitle">TAMAGOTCHI</p>
          <button className="start-btn" onClick={startGame}>
            🐣 孵化
          </button>
        </div>
      </div>
    );
  }

  if (state.gameOver) {
    return <GameOverScreen state={state} onRestart={startGame} />;
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="time-display">⏱ {formatTime(state.elapsedTime)}</div>
        <div className="age-display">🎂 {state.age}岁</div>
      </div>
      <div className="game-body">
        <PetDisplay state={state} />
        <div className="stats-panel">
          <StatBar label="饥饿" value={state.hunger} color="#ff6b35" icon="🍖" />
          <StatBar label="幸福" value={state.happiness} color="#9b5de5" icon="😊" />
          <StatBar label="健康" value={state.health} color="#00c853" icon="❤️" />
          <StatBar label="训练" value={state.training} color="#00b4d8" icon="📈" />
        </div>
      </div>
      <ActionButtons
        state={state}
        onAction={performAction}
        lastActionTime={state.lastActionTime}
      />
    </div>
  );
}

export default App;
