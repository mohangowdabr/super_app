/**
 * ComplianceChecker — rule compliance pass/warn/fail badges.
 */

const STATUS_CONFIG = {
  PASS: { cls: 'badge-pass', icon: '✓', label: 'PASS' },
  WARN: { cls: 'badge-warn', icon: '⚠',  label: 'WARN' },
  FAIL: { cls: 'badge-fail', icon: '✕', label: 'FAIL' },
};

const OVERALL_STYLE = {
  PASS: { color: '#00ff87', border: 'rgba(0,255,135,0.3)',  bg: 'rgba(0,255,135,0.08)'  },
  WARN: { color: '#ffaa00', border: 'rgba(255,170,0,0.3)',  bg: 'rgba(255,170,0,0.08)'  },
  FAIL: { color: '#ff4444', border: 'rgba(255,68,68,0.3)',  bg: 'rgba(255,68,68,0.08)'  },
};

export default function ComplianceChecker({ compliance }) {
  if (!compliance) return null;

  const { overall_status, rules, fail_count, warn_count, projected_finish_battery } = compliance;
  const os = OVERALL_STYLE[overall_status] || OVERALL_STYLE.PASS;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">📋 Rule Compliance</span>
        {/* Overall verdict */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 12px',
          borderRadius: 100,
          background: os.bg,
          border: `1px solid ${os.border}`,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: os.color, letterSpacing: '0.1em' }}>
            {overall_status}
          </span>
          {(fail_count > 0 || warn_count > 0) && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {fail_count > 0 ? `${fail_count}F` : ''}{fail_count > 0 && warn_count > 0 ? ' ' : ''}{warn_count > 0 ? `${warn_count}W` : ''}
            </span>
          )}
        </div>
      </div>

      <div className="card-body">
        {/* Projected finish battery */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
          padding: '6px 10px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: 8,
          border: '1px solid var(--border-subtle)',
        }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Projected Finish Battery</span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 14,
            color: projected_finish_battery > 15 ? '#00ff87' : projected_finish_battery > 8 ? '#ffaa00' : '#ff4444',
          }}>
            {projected_finish_battery?.toFixed(1)}%
          </span>
        </div>

        {/* Rules list */}
        {rules?.map((rule) => {
          const sc = STATUS_CONFIG[rule.status] || STATUS_CONFIG.PASS;
          return (
            <div key={rule.rule_id} className="compliance-row">
              <div className="compliance-info">
                <div className="compliance-name">{rule.name}</div>
                {rule.detail ? (
                  <div className="compliance-detail">{rule.detail}</div>
                ) : (
                  <div className="compliance-detail">{rule.description}</div>
                )}
              </div>
              <span className={`badge ${sc.cls}`}>
                {sc.icon} {sc.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
