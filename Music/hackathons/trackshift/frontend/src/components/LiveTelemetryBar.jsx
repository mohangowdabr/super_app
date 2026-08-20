/**
 * LiveTelemetryBar — sticky top bar showing key race metrics in real time.
 */
export default function LiveTelemetryBar({ race, recommendation }) {
  if (!race) return null;

  const p   = race.player_car;
  const lap = race.lap;

  const battColor =
    p.battery_pct > 50 ? 'success' :
    p.battery_pct > 25 ? 'warning' : 'danger';

  const gapText = p.gap_ahead <= 0 ? 'LEADER' : `+${p.gap_ahead.toFixed(3)}s`;
  const gapColor = p.gap_ahead <= 0 ? 'success' : p.gap_ahead <= 1 ? 'warning' : '';

  const modeClass = {
    CONSERVE:     'mode-conserve',
    BALANCED:     'mode-balanced',
    ATTACK:       'mode-attack',
    PUSH_TO_PASS: 'mode-push',
  }[p.deployment_mode] || '';

  const modeColor = {
    CONSERVE:     '#4fc3f7',
    BALANCED:     '#66bb6a',
    ATTACK:       '#ffa726',
    PUSH_TO_PASS: '#ef5350',
  }[p.deployment_mode] || '#fff';

  return (
    <div className="telemetry-bar">
      {/* Lap */}
      <div className="tel-item">
        <span className="tel-label">Lap</span>
        <span className="tel-value highlight">{lap}/{race.total_laps}</span>
      </div>

      {/* Phase */}
      <div className="tel-item">
        <span className="tel-label">Phase</span>
        <span className="tel-value">{race.race_phase}</span>
      </div>

      {/* Position */}
      <div className="tel-item">
        <span className="tel-label">Position</span>
        <span className="tel-value" style={{ color: p.position <= 3 ? '#ffaa00' : undefined }}>
          P{p.position}
        </span>
      </div>

      {/* Speed */}
      <div className="tel-item">
        <span className="tel-label">Speed</span>
        <span className="tel-value highlight">{p.speed_kmh}<span className="stat-unit">km/h</span></span>
      </div>

      {/* Battery */}
      <div className="tel-item">
        <span className="tel-label">Battery</span>
        <span className={`tel-value ${battColor}`}>{p.battery_pct.toFixed(1)}%</span>
      </div>

      {/* Tyre */}
      <div className="tel-item">
        <span className="tel-label">Tyre</span>
        <span className={`tel-value ${p.tyre_wear_pct > 70 ? 'danger' : p.tyre_wear_pct > 50 ? 'warning' : ''}`}>
          {p.tyre_compound[0]} {p.tyre_wear_pct.toFixed(0)}%
        </span>
      </div>

      {/* Gap */}
      <div className="tel-item">
        <span className="tel-label">Gap Ahead</span>
        <span className={`tel-value ${gapColor}`}>{gapText}</span>
      </div>

      {/* DRS */}
      <div className="tel-item">
        <span className="tel-label">DRS</span>
        <span className={`tel-value ${p.drs_active ? 'drs-active' : 'danger'}`}>
          {p.drs_active ? 'OPEN' : 'CLOSED'}
        </span>
      </div>

      {/* Mode */}
      <div className="tel-item">
        <span className="tel-label">Mode</span>
        <span className="tel-value" style={{ color: modeColor, fontFamily: 'var(--font-display)', fontWeight: 700 }}>
          {p.deployment_mode.replace('_', ' ')}
        </span>
      </div>

      {/* Grip */}
      <div className="tel-item">
        <span className="tel-label">Grip</span>
        <span className={`tel-value ${p.grip_pct < 60 ? 'danger' : p.grip_pct < 80 ? 'warning' : 'success'}`}>
          {p.grip_pct?.toFixed(0) ?? '--'}%
        </span>
      </div>

      {/* Sector */}
      <div className="tel-item">
        <span className="tel-label">Sector</span>
        <span className="tel-value">{race.track.current_sector} / 3</span>
      </div>

      {/* Safety car */}
      {race.safety_car && (
        <div className="tel-item">
          <span className="tel-label">⚠️ SC</span>
          <span className="tel-value warning">ACTIVE</span>
        </div>
      )}
    </div>
  );
}
