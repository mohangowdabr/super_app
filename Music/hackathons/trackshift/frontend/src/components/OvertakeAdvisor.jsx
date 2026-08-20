/**
 * OvertakeAdvisor — circular gauge + risk-reward breakdown.
 * The arc fills clockwise with the overtake success probability.
 */

function ArcGauge({ score, color }) {
  const radius  = 70;
  const cx      = 100;
  const cy      = 90;
  const startDeg = 200;
  const sweep    = 140;  // total arc degrees

  const toRad = (d) => (d * Math.PI) / 180;

  const arcPath = (fromDeg, toDeg) => {
    const x1 = cx + radius * Math.cos(toRad(fromDeg));
    const y1 = cy + radius * Math.sin(toRad(fromDeg));
    const x2 = cx + radius * Math.cos(toRad(toDeg));
    const y2 = cy + radius * Math.sin(toRad(toDeg));
    const large = toDeg - fromDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };

  const filledEnd = startDeg + (score / 100) * sweep;

  return (
    <svg viewBox="0 0 200 110" className="gauge-svg">
      {/* Track arc */}
      <path
        d={arcPath(startDeg, startDeg + sweep)}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={10}
        strokeLinecap="round"
      />
      {/* Filled arc */}
      {score > 0 && (
        <path
          d={arcPath(startDeg, Math.min(filledEnd, startDeg + sweep - 0.5))}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}88)`, transition: 'd 600ms ease' }}
        />
      )}
      {/* Tick marks at 40 and 65 */}
      {[40, 65].map((thresh) => {
        const deg = startDeg + (thresh / 100) * sweep;
        const inner = radius - 14;
        const outer = radius + 2;
        const x1 = cx + inner * Math.cos(toRad(deg));
        const y1 = cy + inner * Math.sin(toRad(deg));
        const x2 = cx + outer * Math.cos(toRad(deg));
        const y2 = cy + outer * Math.sin(toRad(deg));
        return (
          <line
            key={thresh}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={thresh === 65 ? '#00ff87' : '#ffaa00'}
            strokeWidth={2}
          />
        );
      })}
    </svg>
  );
}

export default function OvertakeAdvisor({ recommendation }) {
  if (!recommendation) return null;

  const {
    overtake_score,
    overtake_action,
    success_probability,
    energy_cost_pct,
    net_positive_laps,
    overtake_reasoning,
    overtake_color,
    drs_available,
    laps_remaining,
  } = recommendation;

  const isLeading = overtake_action === 'LEADING';

  const actionStyle = {
    ATTEMPT: { bg: 'rgba(0,255,135,0.12)',  color: '#00ff87', border: 'rgba(0,255,135,0.35)' },
    WAIT:    { bg: 'rgba(255,170,0,0.12)',   color: '#ffaa00', border: 'rgba(255,170,0,0.35)' },
    ABORT:   { bg: 'rgba(255,68,68,0.12)',   color: '#ff4444', border: 'rgba(255,68,68,0.35)' },
    LEADING: { bg: 'rgba(0,210,255,0.10)',   color: '#00d2ff', border: 'rgba(0,210,255,0.25)' },
  }[overtake_action] ?? { bg: 'transparent', color: '#fff', border: 'transparent' };

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">🎯 Overtake Advisor</span>
        {drs_available && (
          <span className="badge badge-pass" style={{ fontSize: 10 }}>DRS OPEN</span>
        )}
      </div>

      <div className="gauge-container">
        <ArcGauge score={isLeading ? 0 : overtake_score} color={overtake_color ?? '#666'} />

        <div style={{ marginTop: -16, textAlign: 'center' }}>
          <div
            className="overtake-score-large"
            style={{ color: isLeading ? 'var(--accent-blue)' : (overtake_color ?? '#fff') }}
          >
            {isLeading ? 'P1' : `${overtake_score}%`}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
            {isLeading ? 'Race Leader' : 'Success Probability'}
          </div>
        </div>

        {/* Action badge */}
        <div
          className="overtake-action"
          style={{
            background: actionStyle.bg,
            color: actionStyle.color,
            border: `1px solid ${actionStyle.border}`,
          }}
        >
          {overtake_action.replace('_', ' ')}
        </div>

        {/* Reasoning */}
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', maxWidth: 260, lineHeight: 1.6 }}>
          {overtake_reasoning}
        </p>

        {/* Stats row */}
        {!isLeading && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 12,
            width: '100%',
            marginTop: 4,
          }}>
            <div className="stat-block" style={{ alignItems: 'center' }}>
              <span className="stat-label">Prob.</span>
              <span className="stat-value" style={{ fontSize: 18, color: overtake_color ?? '#fff' }}>
                {((success_probability ?? 0) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="stat-block" style={{ alignItems: 'center' }}>
              <span className="stat-label">Energy Cost</span>
              <span className="stat-value" style={{ fontSize: 18, color: '#ffaa00' }}>
                {energy_cost_pct?.toFixed(1)}%
              </span>
            </div>
            <div className="stat-block" style={{ alignItems: 'center' }}>
              <span className="stat-label">Net +Laps</span>
              <span className="stat-value" style={{ fontSize: 18, color: '#00d2ff' }}>
                {net_positive_laps}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
