/**
 * WhatIfPanel — interactive sliders for hypothetical scenario analysis.
 * Sends custom inputs to /scenario/what-if and displays the result live.
 */
import { useState, useEffect, useCallback } from 'react';

const API = 'http://localhost:8000';

const RIVAL_MODES = ['CONSERVE', 'BALANCED', 'ATTACK', 'PUSH_TO_PASS'];

export default function WhatIfPanel({ race }) {
  const [battery, setBattery]       = useState(60);
  const [gap, setGap]               = useState(1.5);
  const [lapsLeft, setLapsLeft]     = useState(8);
  const [drs, setDrs]               = useState(true);
  const [rivalMode, setRivalMode]   = useState('BALANCED');
  const [result, setResult]         = useState(null);
  const [loading, setLoading]       = useState(false);

  const fetchWhatIf = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/scenario/what-if`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          battery_pct:    battery,
          gap_ahead:      gap,
          laps_remaining: lapsLeft,
          drs_available:  drs,
          rival_mode:     rivalMode,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error('What-if fetch failed:', e);
    } finally {
      setLoading(false);
    }
  }, [battery, gap, lapsLeft, drs, rivalMode]);

  // Auto-fetch on any slider change (debounced via useEffect)
  useEffect(() => {
    const timer = setTimeout(fetchWhatIf, 300);
    return () => clearTimeout(timer);
  }, [fetchWhatIf]);

  const rec  = result?.recommendation;
  const comp = result?.compliance;

  const modeColor = {
    CONSERVE: '#4fc3f7', BALANCED: '#66bb6a', ATTACK: '#ffa726', PUSH_TO_PASS: '#ef5350',
  };

  const ovColor = rec?.overtake_color ?? '#888';

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">🔬 What-If Scenario Simulator</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
          {loading ? '⏳ COMPUTING...' : 'LIVE ANALYSIS'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 16 }}>
        {/* Left: sliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Battery */}
          <div className="whatif-row">
            <div className="whatif-header">
              <span className="whatif-label">🔋 Battery Level</span>
              <span className="whatif-val">{battery}%</span>
            </div>
            <input type="range" min={5} max={100} step={1}
              value={battery} onChange={e => setBattery(Number(e.target.value))} />
          </div>

          {/* Gap */}
          <div className="whatif-row">
            <div className="whatif-header">
              <span className="whatif-label">📏 Gap Ahead</span>
              <span className="whatif-val">{gap.toFixed(1)}s</span>
            </div>
            <input type="range" min={0.1} max={8} step={0.1}
              value={gap} onChange={e => setGap(Number(e.target.value))} />
          </div>

          {/* Laps remaining */}
          <div className="whatif-row">
            <div className="whatif-header">
              <span className="whatif-label">⏱️ Laps Remaining</span>
              <span className="whatif-val">{lapsLeft}</span>
            </div>
            <input type="range" min={1} max={20} step={1}
              value={lapsLeft} onChange={e => setLapsLeft(Number(e.target.value))} />
          </div>

          {/* DRS toggle */}
          <div className="whatif-row" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="whatif-label">💨 DRS Available</span>
            <button
              onClick={() => setDrs(!drs)}
              style={{
                padding: '4px 14px',
                borderRadius: 100,
                border: `1px solid ${drs ? 'rgba(0,255,135,0.4)' : 'var(--border-subtle)'}`,
                background: drs ? 'rgba(0,255,135,0.1)' : 'transparent',
                color: drs ? '#00ff87' : 'var(--text-muted)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.08em',
              }}
            >
              {drs ? 'OPEN' : 'CLOSED'}
            </button>
          </div>

          {/* Rival mode */}
          <div className="whatif-row">
            <span className="whatif-label" style={{ marginBottom: 6, display: 'block' }}>🎯 Rival Mode</span>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {RIVAL_MODES.map(m => (
                <button
                  key={m}
                  onClick={() => setRivalMode(m)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 6,
                    border: `1px solid ${rivalMode === m ? modeColor[m] + '80' : 'var(--border-subtle)'}`,
                    background: rivalMode === m ? `${modeColor[m]}15` : 'transparent',
                    color: rivalMode === m ? modeColor[m] : 'var(--text-muted)',
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.08em',
                    fontFamily: 'var(--font-display)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {m.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rec ? (
            <>
              {/* Recommended mode */}
              <div style={{
                textAlign: 'center',
                padding: '12px',
                background: `${rec.mode_color}12`,
                border: `1px solid ${rec.mode_color}40`,
                borderRadius: 12,
              }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{rec.mode_icon}</div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 700,
                  color: rec.mode_color,
                  letterSpacing: '0.08em',
                }}>
                  {rec.recommended_mode.replace('_', ' ')}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {(rec.mode_confidence * 100).toFixed(0)}% confidence
                </div>
              </div>

              {/* Overtake score */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
              }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 2 }}>
                    OVERTAKE SCORE
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: ovColor, lineHeight: 1 }}>
                    {rec.overtake_score}%
                  </div>
                </div>
                <div style={{
                  padding: '4px 12px',
                  borderRadius: 100,
                  background: `${ovColor}15`,
                  border: `1px solid ${ovColor}40`,
                  color: ovColor,
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '0.1em',
                }}>
                  {rec.overtake_action}
                </div>
              </div>

              {/* Compliance overall */}
              {comp && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Compliance</span>
                  <span className={`badge badge-${comp.overall_status.toLowerCase()}`}>
                    {comp.overall_status}
                  </span>
                </div>
              )}

              {/* Why text */}
              <div style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                padding: '8px 10px',
                background: 'rgba(0,210,255,0.04)',
                border: '1px solid rgba(0,210,255,0.1)',
                borderRadius: 8,
              }}>
                {rec.why_text}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20, fontSize: 12 }}>
              Adjust sliders to analyze a scenario...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
