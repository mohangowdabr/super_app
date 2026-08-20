/**
 * LeaderBoard — live race standings with mode indicators.
 */
export default function LeaderBoard({ race }) {
  if (!race?.all_cars) return null;

  const cars = race.all_cars;

  const modeColor = {
    CONSERVE:     '#4fc3f7',
    BALANCED:     '#66bb6a',
    ATTACK:       '#ffa726',
    PUSH_TO_PASS: '#ef5350',
  };

  const modeShort = {
    CONSERVE:     'CON',
    BALANCED:     'BAL',
    ATTACK:       'ATK',
    PUSH_TO_PASS: 'P2P',
  };

  const posClass = (pos) => {
    if (pos === 1) return 'p1';
    if (pos === 2) return 'p2';
    if (pos === 3) return 'p3';
    return '';
  };

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">🏁 Race Standings</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
          L{race.lap}/{race.total_laps}
        </span>
      </div>
      <div className="card-body" style={{ padding: '8px 12px' }}>
        {cars.map((car) => {
          const isPlayer = car.car_id === 'P3';
          const mc = modeColor[car.deployment_mode] || '#fff';
          const ms = modeShort[car.deployment_mode] || car.deployment_mode;

          return (
            <div
              key={car.car_id}
              className={`lb-row ${isPlayer ? 'player' : ''}`}
              title={`${car.name} | ${car.team}`}
            >
              <span className={`lb-pos ${posClass(car.position)}`}>
                {car.position === 1 ? '🥇' : `P${car.position}`}
              </span>
              <span className="lb-dot" style={{ background: car.color }} />
              <span className="lb-name">
                {isPlayer ? '★ ' : ''}{car.name.split('.')[1]?.trim() ?? car.name}
              </span>
              <span className="lb-gap">
                {car.gap_ahead <= 0 ? '—' : `+${car.gap_ahead.toFixed(2)}`}
              </span>
              <span
                className="lb-mode"
                style={{
                  background: `${mc}18`,
                  color: mc,
                  border: `1px solid ${mc}40`,
                }}
              >
                {ms}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
