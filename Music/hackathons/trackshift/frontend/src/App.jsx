/**
 * TrackShift — AI Motorsport Intelligence Platform
 * Main application: WebSocket management, layout, race control.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import LiveTelemetryBar  from './components/LiveTelemetryBar.jsx';
import LeaderBoard       from './components/LeaderBoard.jsx';
import TrackMap          from './components/TrackMap.jsx';
import OvertakeAdvisor   from './components/OvertakeAdvisor.jsx';
import EnergyPanel       from './components/EnergyPanel.jsx';
import XAIPanel          from './components/XAIPanel.jsx';
import ComplianceChecker from './components/ComplianceChecker.jsx';
import WhatIfPanel       from './components/WhatIfPanel.jsx';
import PostRaceReport    from './components/PostRaceReport.jsx';

const WS_URL  = 'ws://localhost:8000/ws/telemetry';
const API_URL = 'http://localhost:8000';

export default function App() {
  const [race,           setRace]           = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [compliance,     setCompliance]     = useState(null);
  const [connected,      setConnected]      = useState(false);
  const [isRunning,      setIsRunning]      = useState(false);
  const [showReport,     setShowReport]     = useState(false);
  const [connectionErr,  setConnectionErr]  = useState(false);

  const wsRef   = useRef(null);
  const timerRef = useRef(null);

  // ── WebSocket ────────────────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setConnectionErr(false);
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data.race)           setRace(data.race);
          if (data.recommendation) setRecommendation(data.recommendation);
          if (data.compliance)     setCompliance(data.compliance);
        } catch (e) {
          console.warn('WS parse error:', e);
        }
      };

      ws.onerror = () => {
        setConnected(false);
        setConnectionErr(true);
      };

      ws.onclose = () => {
        setConnected(false);
        // Attempt reconnect after 2s
        setTimeout(connect, 2000);
      };
    } catch (e) {
      setConnectionErr(true);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      clearInterval(timerRef.current);
    };
  }, [connect]);

  // Show post-race report when race finishes
  useEffect(() => {
    if (race?.finished) {
      setIsRunning(false);
      setTimeout(() => setShowReport(true), 1200);
    }
  }, [race?.finished]);

  // ── Auto-advance via WebSocket ───────────────────────────────────────────
  const startRace = () => {
    sendWS({ action: 'start' });
    setIsRunning(true);
  };

  const pauseRace = () => {
    sendWS({ action: 'pause' });
    setIsRunning(r => !r);
  };

  const resetRace = () => {
    sendWS({ action: 'reset' });
    setIsRunning(false);
    setShowReport(false);
    setRace(null);
    setRecommendation(null);
    setCompliance(null);
  };

  const advanceLap = () => {
    sendWS({ action: 'advance' });
  };

  const setMode = (mode) => {
    sendWS({ action: 'set_mode', mode });
  };

  const sendWS = (payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="app-wrapper">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="app-header">
        <div className="logo">
          <div className="logo-icon">⚡</div>
          <div>
            <div className="logo-text">TrackShift</div>
            <div className="logo-sub">AI Motorsport Intelligence</div>
          </div>
        </div>

        {/* Connection status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {race?.safety_car && (
            <div className="safety-car-banner" style={{ fontSize: 11 }}>
              ⚠️ Safety Car
            </div>
          )}

          <div className="live-indicator">
            <div
              className="pulse-dot"
              style={{ background: connected ? 'var(--green)' : 'var(--red)' }}
            />
            <span>{connected ? 'CONNECTED' : connectionErr ? 'NO BACKEND' : 'CONNECTING…'}</span>
          </div>

          {/* Race controls */}
          <div className="header-controls">
            {!race?.finished && (
              <>
                <button
                  className="btn btn-ghost"
                  onClick={advanceLap}
                  disabled={!connected || race?.finished}
                  title="Advance one lap manually"
                >
                  ⏭ Step
                </button>

                <button
                  className={`btn ${isRunning ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={isRunning ? pauseRace : startRace}
                  disabled={!connected || race?.finished}
                >
                  {isRunning ? '⏸ Pause' : '▶ Start Race'}
                </button>
              </>
            )}

            <button className="btn btn-ghost" onClick={resetRace} disabled={!connected}>
              ↺ Reset
            </button>

            {race?.finished && (
              <button className="btn btn-success" onClick={() => setShowReport(true)}>
                📊 View Report
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Connection error banner ─────────────────────────────────────── */}
      {connectionErr && (
        <div style={{
          padding: '8px 24px',
          background: 'rgba(255,68,68,0.1)',
          border: '1px solid rgba(255,68,68,0.3)',
          borderTop: 'none',
          color: '#ff4444',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          ⚠️ Cannot connect to backend. Start it with:
          <code style={{ fontFamily: 'var(--font-mono)', background: 'rgba(255,68,68,0.1)', padding: '1px 6px', borderRadius: 4 }}>
            cd backend && uvicorn main:app --reload
          </code>
        </div>
      )}

      {/* ── Live Telemetry Bar ──────────────────────────────────────────── */}
      <LiveTelemetryBar race={race} recommendation={recommendation} />

      {/* ── No data placeholder ─────────────────────────────────────────── */}
      {!race && (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          color: 'var(--text-muted)',
        }}>
          <div style={{ fontSize: 64 }}>🏎️</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-secondary)' }}>
            Ready to Race
          </div>
          <p style={{ fontSize: 14, maxWidth: 400, textAlign: 'center', lineHeight: 1.7 }}>
            {connected
              ? 'Click ▶ Start Race to begin the simulation, or use ⏭ Step to advance lap by lap.'
              : 'Start the backend server to connect.'}
          </p>
          {connected && (
            <button className="btn btn-primary" style={{ fontSize: 16, padding: '12px 32px' }} onClick={startRace}>
              ▶ Start Race
            </button>
          )}
        </div>
      )}

      {/* ── Main Dashboard ─────────────────────────────────────────────── */}
      {race && (
        <>
          <div className="main-grid">
            {/* Left column */}
            <div className="col-left">
              <TrackMap race={race} />
              <LeaderBoard race={race} />
            </div>

            {/* Center column */}
            <div className="col-center">
              <OvertakeAdvisor recommendation={recommendation} />
              <XAIPanel recommendation={recommendation} />
            </div>

            {/* Right column */}
            <div className="col-right">
              <EnergyPanel
                race={race}
                recommendation={recommendation}
                onSetMode={setMode}
              />
              <ComplianceChecker compliance={compliance} />
            </div>
          </div>

          {/* Bottom row — What-If panel */}
          <div style={{ padding: '0 24px 24px' }}>
            <WhatIfPanel race={race} />
          </div>
        </>
      )}

      {/* ── Post-Race Report Modal ──────────────────────────────────────── */}
      {showReport && race?.finished && (
        <PostRaceReport race={race} onClose={() => setShowReport(false)} />
      )}
    </div>
  );
}
