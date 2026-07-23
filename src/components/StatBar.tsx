interface Props {
  label: string;
  value: number;
  color: string;
  icon: string;
}

export function StatBar({ label, value, color, icon }: Props) {
  const isLow =
    (label === '饥饿' && value < 60) ||
    (label === '幸福' && value < 50) ||
    (label === '健康' && value < 30);

  return (
    <div className="stat-bar">
      <div className="stat-label">
        <span className="stat-icon">{icon}</span>
        <span>{label}</span>
        <span className="stat-value" style={{ color: isLow ? '#ff0000' : color }}>
          {Math.round(value)}
        </span>
      </div>
      <div className="stat-track">
        <div
          className="stat-fill"
          style={{
            width: `${value}%`,
            backgroundColor: isLow ? '#ff0000' : color,
          }}
        />
      </div>
    </div>
  );
}
