/**
 * TrackMap — SVG circuit visualization with live car positions.
 * Features DRS zone highlights and sector indicators.
 */

// Simplified circuit path waypoints (normalized 0-1 coords mapped to SVG space)
const CIRCUIT_PATH = `
  M 30 100
  L 220 100
  Q 250 100 250 80
  L 250 60
  Q 250 40 230 35
  L 160 30
  Q 135 28 120 42
  L 100 65
  Q 85 80 60 78
  L 40 75
  Q 22 74 22 92
  L 22 105
  Q 22 118 35 118
  L 30 118
  Z
`;

// Track outline as a closed loop for visual
const TRACK_WAYPOINTS = [
  [30, 100], [220, 100], [250, 80], [250, 50], [230, 32], [160, 28],
  [120, 38], [100, 62], [75, 78], [40, 75], [20, 90], [20, 108], [28, 118], [30, 100],
];

const ptStr = (pts) => pts.map(p => p.join(',')).join(' ');

// DRS zones: sector 1 (main straight) = first segment, sector 3 (exit straight)
const DRS_SEGMENTS = {
  1: { from: 0, to: 1 },   // main straight indices in waypoints
  3: { from: 7, to: 9 },   // exit straight
};

function carPositionOnTrack(position, totalCars) {
  // Distribute cars around the track path
  const frac = (position - 1) / totalCars;
  const idx  = Math.floor(frac * (TRACK_WAYPOINTS.length - 1));
  const t    = (frac * (TRACK_WAYPOINTS.length - 1)) - idx;
  const p0   = TRACK_WAYPOINTS[Math.min(idx, TRACK_WAYPOINTS.length - 1)];
  const p1   = TRACK_WAYPOINTS[Math.min(idx + 1, TRACK_WAYPOINTS.length - 1)];
  return [
    p0[0] + (p1[0] - p0[0]) * t,
    p0[1] + (p1[1] - p0[1]) * t,
  ];
}

export default function TrackMap({ race }) {
  if (!race) return null;

  const cars       = race.all_cars ?? [];
  const sector     = race.track?.current_sector ?? 1;
  const drsEnabled = race.drs_enabled;
  const safetycar  = race.safety_car;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">🗺️ Circuit Alpha</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                width: 28, height: 20,
                borderRadius: 4,
                background: s === sector ? 'var(--accent-blue)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${s === sector ? 'var(--accent-blue)' : 'var(--border-subtle)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                fontWeight: 700,
                color: s === sector ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.3s ease',
              }}
            >
              S{s}
            </div>
          ))}
        </div>
      </div>

      <div className="track-svg-container">
        <svg viewBox="0 0 270 150" width="100%" height="auto" style={{ maxHeight: 180 }}>
          {/* Background glow for DRS zones */}
          {drsEnabled && [1, 3].includes(sector) && (
            <>
              <rect x={20} y={94} width={215} height={14} rx={4} fill="rgba(0,255,135,0.06)" />
            </>
          )}

          {/* Track border (outer) */}
          <polyline
            points={ptStr(TRACK_WAYPOINTS)}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* DRS zone highlights */}
          {drsEnabled && (
            <>
              {/* Sector 1: main straight */}
              <line x1={30} y1={101} x2={222} y2={101} stroke="#00ff8760" strokeWidth={3} strokeLinecap="round" />
              {/* Sector 3: exit straight */}
              <line x1={73} y1={78} x2={42} y2={76} stroke="#00ff8760" strokeWidth={3} strokeLinecap="round" />
            </>
          )}

          {/* Track surface */}
          <polyline
            points={ptStr(TRACK_WAYPOINTS)}
            fill="none"
            stroke={safetycar ? '#ffaa0044' : 'rgba(255,255,255,0.06)'}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Center line */}
          <polyline
            points={ptStr(TRACK_WAYPOINTS)}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={1}
            strokeDasharray="4 6"
            strokeLinecap="round"
          />

          {/* Start/Finish line */}
          <rect x={28} y={94} width={3} height={14} fill="white" rx={1} />

          {/* DRS zone labels */}
          {drsEnabled && (
            <>
              <text x={125} y={92} fill="#00ff87" fontSize={7} fontFamily="var(--font-mono)" textAnchor="middle">
                DRS ZONE 1
              </text>
              <text x={58} y={72} fill="#00ff87" fontSize={6} fontFamily="var(--font-mono)" textAnchor="middle">
                DRS 2
              </text>
            </>
          )}

          {/* Cars */}
          {cars.map((car) => {
            const isPlayer = car.car_id === 'P3';
            const [cx, cy] = carPositionOnTrack(car.position, cars.length);

            return (
              <g key={car.car_id}>
                {/* Glow for player car */}
                {isPlayer && (
                  <circle
                    cx={cx} cy={cy} r={9}
                    fill={`${car.color}30`}
                    stroke={car.color}
                    strokeWidth={1.5}
                    strokeOpacity={0.4}
                  />
                )}
                {/* Car dot */}
                <circle
                  cx={cx} cy={cy}
                  r={isPlayer ? 5 : 3.5}
                  fill={car.color}
                  stroke={isPlayer ? '#fff' : 'rgba(255,255,255,0.3)'}
                  strokeWidth={isPlayer ? 1.5 : 0.8}
                />
                {/* Position label for top 3 or player */}
                {(car.position <= 3 || isPlayer) && (
                  <text
                    x={cx + 7} y={cy + 3}
                    fill={isPlayer ? '#fff' : 'var(--text-muted)'}
                    fontSize={isPlayer ? 7 : 6}
                    fontFamily="var(--font-mono)"
                    fontWeight={isPlayer ? '700' : '400'}
                  >
                    P{car.position}
                  </text>
                )}
              </g>
            );
          })}

          {/* Safety car indicator */}
          {safetycar && (
            <g>
              <rect x={90} y={60} width={80} height={16} rx={4} fill="rgba(255,170,0,0.25)" stroke="#ffaa00" strokeWidth={1} />
              <text x={130} y={71} fill="#ffaa00" fontSize={7} fontFamily="var(--font-display)" textAnchor="middle" fontWeight="700">
                ⚠ SAFETY CAR
              </text>
            </g>
          )}

          {/* Track name label */}
          <text x={135} y={145} fill="rgba(255,255,255,0.15)" fontSize={8} fontFamily="var(--font-display)" textAnchor="middle" letterSpacing={2}>
            CIRCUIT ALPHA
          </text>
        </svg>
      </div>

      {/* Sector info */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        padding: '8px 12px',
        borderTop: '1px solid var(--border-subtle)',
        fontSize: 11,
        color: 'var(--text-muted)',
      }}>
        <span>S1: Main Straight <span style={{ color: '#00ff87' }}>DRS</span></span>
        <span>S2: Technical</span>
        <span>S3: Power Exit <span style={{ color: '#00ff87' }}>DRS</span></span>
      </div>
    </div>
  );
}
