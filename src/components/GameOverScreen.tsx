import type { GameState } from '../types';

interface Props {
  state: GameState;
  onRestart: () => void;
}

export function GameOverScreen({ state, onRestart }: Props) {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}分${s}秒`;
  };

  const getGrade = () => {
    const { age, health, happiness, hunger, training } = state;
    const score = age * 10 + health + happiness + hunger + training;
    if (score >= 500) return { grade: 'S', color: '#ffd700', text: '传奇宠物大师！' };
    if (score >= 400) return { grade: 'A', color: '#00ff00', text: '非常优秀！' };
    if (score >= 300) return { grade: 'B', color: '#00bfff', text: '表现不错！' };
    if (score >= 200) return { grade: 'C', color: '#ffa500', text: '还行吧...' };
    return { grade: 'D', color: '#ff4444', text: '需要更多关爱' };
  };

  const { grade, color, text } = getGrade();
  const score = state.age * 10 + state.health + state.happiness + state.hunger + state.training;

  const deathReason =
    state.hunger === 0
      ? '饥饿过度'
      : state.happiness === 0
      ? '抑郁而终'
      : state.health === 0
      ? '健康崩溃'
      : '随机事件';

  return (
    <div className="game-over-screen">
      <div className="game-over-card">
        <h1 className="game-over-title"> GAME OVER </h1>
        <div className="death-reason">死因: {deathReason}</div>
        <div className="grade-display" style={{ color }}>
          {grade}
        </div>
        <div className="grade-text" style={{ color }}>
          {text}
        </div>
        <div className="stats-summary">
          <h3>📊 统计数据</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-name">存活时间</span>
              <span className="stat-num">{formatTime(state.elapsedTime)}</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">最终年龄</span>
              <span className="stat-num">{state.age}岁</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">总分</span>
              <span className="stat-num">{score}</span>
            </div>
          </div>
          <h3>🎮 操作统计</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-name">🍔 喂食</span>
              <span className="stat-num">{state.totalFeed}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">⚽ 玩耍</span>
              <span className="stat-num">{state.totalPlay}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">👏 表扬</span>
              <span className="stat-num">{state.totalPraise}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">💪 训练</span>
              <span className="stat-num">{state.totalTrain}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">🧹 清洁</span>
              <span className="stat-num">{state.totalClean}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">💊 吃药</span>
              <span className="stat-num">{state.totalMedicine}次</span>
            </div>
          </div>
          <h3>📈 最终状态</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-name">饥饿</span>
              <span className="stat-num">{state.hunger}</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">幸福</span>
              <span className="stat-num">{state.happiness}</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">健康</span>
              <span className="stat-num">{state.health}</span>
            </div>
            <div className="stat-item">
              <span className="stat-name">训练</span>
              <span className="stat-num">{state.training}</span>
            </div>
          </div>
        </div>
        <button className="restart-btn" onClick={onRestart}>
          🔄 再养一只
        </button>
      </div>
    </div>
  );
}
