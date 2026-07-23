import type { Action, GameState } from '../types';

interface Props {
  state: GameState;
  onAction: (action: Action) => void;
  lastActionTime: number;
}

const ACTIONS: { action: Action; label: string; emoji: string }[] = [
  { action: 'feed', label: '喂食', emoji: '🍔' },
  { action: 'play', label: '玩耍', emoji: '⚽' },
  { action: 'praise', label: '表扬', emoji: '👏' },
  { action: 'train', label: '训练', emoji: '💪' },
  { action: 'clean', label: '清洁', emoji: '🧹' },
  { action: 'medicine', label: '吃药', emoji: '💊' },
];

export function ActionButtons({ state, onAction, lastActionTime }: Props) {
  const now = Date.now();
  const timeSinceLast = now - lastActionTime;
  const canAct = timeSinceLast >= 5000 || lastActionTime === 0;
  const cooldownRemaining = canAct ? 0 : Math.ceil((5000 - timeSinceLast) / 1000);

  return (
    <div className="action-buttons">
      <div className="cooldown-bar">
        {canAct ? (
          <span className="cooldown-ready">✅ 可以操作</span>
        ) : (
          <span className="cooldown-waiting">
            ⏳ 冷却中 {cooldownRemaining}s
          </span>
        )}
      </div>
      <div className="buttons-grid">
        {ACTIONS.map(({ action, label, emoji }) => {
          const disabled =
            !canAct ||
            (action === 'medicine' && !state.isSick) ||
            state.gameOver;

          return (
            <button
              key={action}
              className="action-btn"
              disabled={disabled}
              onClick={() => onAction(action)}
              data-testid={`action-${action}`}
            >
              <span className="btn-emoji">{emoji}</span>
              <span className="btn-label">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
