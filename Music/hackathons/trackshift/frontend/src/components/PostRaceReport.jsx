/**
 * PostRaceReport — end-of-race modal with strategy grade and summary stats.
 */
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function PostRaceReport({ race, onClose }) {
  if (!race?.finished) return null;

  const cars = race.all_cars ?? [];
  const player = cars.find(c => c.car_id === 'P3') ?? cars[0];

  if (!player) return null;

  const position = player.position;
  const battery  = player.battery_pct;
  const tyre     = player.tyre_wear_pct;
  const bestLap  = player.best_lap;
  const lapTimes = player.lap_times ?? [];

  // Efficiency score: weighted avg of battery remaining, position, tyre management
  const posScore     = Math.max(0, (10 - position) / 9);
  const battScore    = battery / 100;
  const tyreScore    = Math.max(0, (100 - tyre) / 100);
  const effScore     = Math.round((posScore * 0.5 + battScore * 0.3 + tyreScore * 0.2) * 100);

  const grade =
    effScore >= 80 ? { letter: 'S', color: '#00ff87' } :
    effScore >= 65 ? { letter: 'A', color: '#4fc3f7' } :
    effScore >= 50 ? { letter: 'B', color: '#66bb6a' } :
    effScore >= 35 ? { letter: 'C', color: '#ffa726' } :
                     { letter: 'D', color: '#ff4444' };

  const lapChartData = lapTimes.slice(-20).map((t, i) => ({
    lap: i + 1,
    time: t,
    delta: t - (lapTimes[0] ?? t),
  }));

  const topFinisher = cars[0];

  return (
    <div className="post-race-overlay" onClick={onClose}>
      <div className="post-race-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: 'var(--text-muted)', marginBottom: 8 }}>
            RACE COMPLETE — STRATEGY DEBRIEF
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-primary)' }}>
            Circuit Alpha · {race.total_laps} Laps
          </h2>
        </div>

        {/* Grade circle */}
        <div
          className="grade-circle"
          style={{ borderColor: grade.color, color: grade.color, boxShadow: `0 0 30px ${grade.color}44` }}
        >
          {grade.letter}
        </div>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
          Efficiency Score: <strong style={{ color: grade.color }}>{effScore}/100</strong>
        </p>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Finish Position', value: `P${position}`, color: position <= 3 ? '#ffaa00' : 'var(--text-primary)' },
            { label: 'Battery Remaining', value: `${battery.toFixed(1)}%`, color: battery > 15 ? '#00ff87' : '#ff4444' },
            { label: 'Tyre Wear', value: `${tyre.toFixed(0)}%`, color: tyre < 80 ? '#00ff87' : '#ffa726' },
            { label: 'Best Lap', value: bestLap ? `${bestLap.toFixed(3)}s` : '—', color: '#00d2ff' },
            { label: 'Race Winner', value: topFinisher?.name?.split('.')[1]?.trim() ?? '—', color: '#ffaa00' },
            { label: 'Total Laps', value: race.total_laps, color: 'var(--text-primary)' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 12,
              padding: '12px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 4 }}>
                {stat.label}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: stat.color }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Lap time chart */}
        {lapChartData.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 8 }}>
              LAP TIME PROGRESSION
            </p>
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={lapChartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <XAxis dataKey="lap" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: 'var(--text-muted)', fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8 }}
                  formatter={(v) => [`${v.toFixed(2)}s`, 'Lap Time']}
                />
                <Bar dataKey="time" radius={[2, 2, 0, 0]}>
                  {lapChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.delta < 0 ? '#00ff87' : entry.delta < 1 ? '#66bb6a' : '#ffa726'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Tips */}
        <div style={{
          background: 'rgba(0,210,255,0.05)',
          border: '1px solid rgba(0,210,255,0.15)',
          borderRadius: 12,
          padding: 16,
          fontSize: 12,
          color: 'var(--text-secondary)',
          lineHeight: 1.7,
          marginBottom: 20,
        }}>
          <p style={{ fontWeight: 600, color: 'var(--accent-blue)', marginBottom: 6, letterSpacing: '0.06em' }}>
            🏁 POST-RACE INSIGHT
          </p>
          {position <= 3
            ? `Outstanding strategy execution! P${position} finish with ${battery.toFixed(0)}% battery remaining shows excellent energy management.`
            : `Finished P${position}. Battery reserve of ${battery.toFixed(0)}% suggests ${battery > 40 ? 'under-deployment — more aggressive modes could have gained positions' : 'energy was deployed effectively but overtake windows may have been missed'}.`
          }
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>
          Close Report
        </button>
      </div>
    </div>
  );
}
