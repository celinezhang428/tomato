import type { GameState } from '../types';

interface Props {
  state: GameState;
}

const PET_EMOJIS = ['🐱', '🐶', '🐰', '🐻', '🐼', '🦊', '🐸', '🐷'];

export function PetDisplay({ state }: Props) {
  const petEmoji = PET_EMOJIS[state.age % PET_EMOJIS.length];

  const getStatuses = () => {
    const statuses: { text: string; color: string }[] = [];
    if (state.hunger < 60)
      statuses.push({ text: '饿死了', color: '#ff6b35' });
    if (state.happiness < 50)
      statuses.push({ text: '郁闷', color: '#9b5de5' });
    if (state.health < 30)
      statuses.push({ text: '快打120', color: '#f15bb5' });
    return statuses;
  };

  const statuses = getStatuses();

  return (
    <div className="pet-area">
      <div className="pet-container">
        <div className="pet-emoji" data-testid="pet-emoji">
          {state.isSick ? '🤢' : petEmoji}
        </div>
        {state.poopCount > 0 && (
          <div className="poop-area">
            {'💩'.repeat(state.poopCount)}
          </div>
        )}
      </div>
      {statuses.length > 0 && (
        <div className="status-badges">
          {statuses.map((s, i) => (
            <div
              key={i}
              className="status-badge"
              style={{ backgroundColor: s.color }}
            >
              {s.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
