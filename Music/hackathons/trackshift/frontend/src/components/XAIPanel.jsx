/**
 * XAIPanel — Explainable AI factor breakdown.
 * Shows the weighted factors behind the current recommendation as horizontal bars.
 */

const FACTOR_COLORS = {
  'Battery Level':        '#00d2ff',
  'Gap Closeness':        '#ffa726',
  'DRS Available':        '#00ff87',
  'Tyre Condition':       '#ab47bc',
  'Race Urgency':         '#ef5350',
  'Rival Vulnerability':  '#66bb6a',
};

const FACTOR_ICONS = {
  'Battery Level':        '🔋',
  'Gap Closeness':        '📏',
  'DRS Available':        '💨',
  'Tyre Condition':       '🏎️',
  'Race Urgency':         '⏱️',
  'Rival Vulnerability':  '🎯',
};

export default function XAIPanel({ recommendation }) {
  if (!recommendation?.factors) return null;

  const factors = recommendation.factors;
  const mode    = recommendation.recommended_mode;
  const icon    = recommendation.mode_icon;
  const whyText = recommendation.why_text;
  const modeColor = recommendation.mode_color;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">🧠 Explainability (XAI)</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 12,
            fontWeight: 700,
            color: modeColor,
            letterSpacing: '0.08em',
          }}>
            {mode?.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="card-body">
        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.04em' }}>
          Factor weights driving the current recommendation:
        </p>

        {Object.entries(factors).map(([name, value]) => {
          const color = FACTOR_COLORS[name] || '#888';
          const pct   = Math.round(value * 100);
          const icon  = FACTOR_ICONS[name] || '•';

          return (
            <div key={name} className="xai-row">
              <span className="xai-label">
                <span style={{ marginRight: 5 }}>{icon}</span>
                {name}
              </span>
              <div className="xai-bar-track">
                <div
                  className="xai-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${color}60, ${color})`,
                  }}
                />
              </div>
              <span className="xai-pct">{pct}%</span>
            </div>
          );
        })}

        {/* Why text */}
        <div className="why-box" style={{ marginTop: 14 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-blue)', marginBottom: 6, letterSpacing: '0.08em' }}>
            ENGINEER'S BRIEF
          </p>
          {whyText}
        </div>
      </div>
    </div>
  );
}
