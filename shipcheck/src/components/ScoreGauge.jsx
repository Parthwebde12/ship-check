export default function ScoreGauge({ score, grade, label, limited }) {
  const radius = 38;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const gaugeColor =
    grade === 'A' || grade === 'B' ? 'var(--pass)' : grade === 'C' ? 'var(--warn)' : 'var(--fail)';

  return (
    <div className={`score-card score-gauge-card grade-${grade.toLowerCase()}`}>
      <div className="gauge-wrap">
        <svg
          className="gauge"
          width={radius * 2}
          height={radius * 2}
          viewBox={`0 0 ${radius * 2} ${radius * 2}`}
          role="img"
          aria-label={`Ship readiness score: ${score}/100, grade ${grade}`}
        >
          <title>Ship readiness score {score}/100, grade {label}</title>
          <circle
            className="gauge-track"
            cx={radius}
            cy={radius}
            r={radius - strokeWidth / 2}
            stroke="var(--border)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            className="gauge-progress"
            cx={radius}
            cy={radius}
            r={radius - strokeWidth / 2}
            stroke={gaugeColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
          />
        </svg>
        <div className="gauge-text">
          <span className="gauge-score">{score}</span>
          <span className="gauge-sub">/100</span>
        </div>
      </div>
      <div className="score-meta">
        <div className="grade-row">
          <span className="grade-badge">{grade}</span>
          <strong>{label}</strong>
        </div>
        <small>
          {limited ? 'Partial scan (large repo)' : 'Ship readiness score'}
        </small>
      </div>
    </div>
  );
}
