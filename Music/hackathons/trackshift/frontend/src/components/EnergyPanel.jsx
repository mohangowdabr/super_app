/**
 * EnergyPanel — battery trend chart + mode selector buttons.
 */
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const MODE_META = {
  CONSERVE: { label: 'Conserve', color: '#4fc3f7', cls: 'conserve', icon: '❄️', desc: 'Save energy' },
  BALANCED: { label: 'Balanced', color: '#66bb6a', cls: 'balanced', icon: '⚖️', desc: 'Default mode' },
  ATTACK: { label: 'Attack', color: '#ffa726', cls: 'attack', icon: '⚡', desc: '+0.9s/lap speed' },
  PUSH_TO_PASS: { label: 'Push to Pass', color: '#ef5350', cls: 'push', icon: '🔥', desc: 'Max deploy, 3-lap CD' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-medium)',
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 12,
    }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Lap {label}</p>
      <p style={{ color: '#00d2ff', fontFamily: 'var(--font-mono)' }}>
        Battery: {payload[0]?.value?.toFixed(1)}%
      </p>
    </div>
  );
};

export default function EnergyPanel({ race, recommendation, onSetMode }) {
  if (!race) return null;

  const p = race.player_car;
  const history = (p.lap_times || []).map((_, i) => ({
    lap: i + 1,
    battery: Math.max(5, 85 - i * 3.5 + Math.random() * 2),  // estimated curve
  }));

  // Build actual battery history from current state (approximation)
  const currentBattery = p.battery_pct;
  const lap = race.lap;

  // Generate smooth history
  const chartData = [];
  for (let i = 0; i <= lap; i++) {
    const decay = (85 - currentBattery) / Math.max(1, lap);
    chartData.push({
      lap: i,
      battery: Math.max(5, Math.min(100, 85 - decay * i + (Math.random() - 0.5) * 1.5)),
    });
  }
  // Add current lap explicitly
  if (chartData.length > 0) {
    chartData[chartData.length - 1].battery = currentBattery;
  }

  const modeRec = recommendation?.recommended_mode;
  const modeScores = recommendation?.mode_scores || {};

  const battColor =
    currentBattery > 50 ? '#00ff87' :
      currentBattery > 25 ? '#ffaa00' : '#ff4444';

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">⚡ Energy Management</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: battColor, fontWeight: 700 }}>
            {currentBattery.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Battery chart */}
      <div style={{ padding: '12px 12px 0' }}>
        <div className="progress-track" style={{ marginBottom: 12 }}>
          <div
            className="progress-fill"
            style={{
              width: `${currentBattery}%`,
              background: `linear-gradient(90deg, ${battColor}88, ${battColor})`,
            }}
          />
        </div>

        <ResponsiveContainer width="100%" height={110}>
          <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="battGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#00d2ff" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="lap"
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={20} stroke="#ff444455" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="battery"
              stroke="#00d2ff"
              strokeWidth={2}
              fill="url(#battGrad)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Mode selector */}
      <div className="card-body" style={{ paddingTop: 8 }}>
        <p className="card-title" style={{ marginBottom: 10 }}>Deployment Mode</p>
        <div className="mode-grid">
          {Object.entries(MODE_META).map(([key, meta]) => {
            const isActive = p.deployment_mode === key;
            const isRec = modeRec === key;
            const score = modeScores[key] ?? 0;
            const cooldown = p.mode_cooldown > 0 && key === 'PUSH_TO_PASS';

            return (
              <button
                key={key}
                className={`mode-btn ${isActive ? 'active ' + meta.cls : ''}`}
                onClick={() => onSetMode(key)}
                disabled={cooldown}
                title={`${meta.desc}${cooldown ? ` (cooldown: ${p.mode_cooldown} laps)` : ''}`}
                style={{ position: 'relative' }}
              >
                {isRec && (
                  <span style={{
                    position: 'absolute',
                    top: 4, right: 6,
                    fontSize: 8,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: meta.color,
                    background: `${meta.color}20`,
                    padding: '1px 5px',
                    borderRadius: 4,
                  }}>
                    REC
                  </span>
                )}
                <span style={{ fontSize: 20 }}>{meta.icon}</span>
                <span className="mode-btn-label">{meta.label}</span>
                <span className="mode-btn-score" style={{ color: meta.color }}>
                  {cooldown ? `⏳${p.mode_cooldown}` : `${Math.round(score * 100)}%`}
                </span>
              </button>
            );
          })}
        </div>

        {modeRec && (
          <div style={{
            marginTop: 10,
            padding: '8px 12px',
            background: 'rgba(0,210,255,0.06)',
            border: '1px solid rgba(0,210,255,0.15)',
            borderRadius: 8,
            fontSize: 12,
            color: 'var(--text-secondary)',
          }}>
            💡 {recommendation.mode_reasoning}
          </div>
        )}
      </div>
    </div>
  );
}
