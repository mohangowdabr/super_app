import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#38bdf8', '#a78bfa', '#fbbf24'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="card-flush px-4 py-3">
        <p className="text-[13px] font-semibold text-[var(--color-text-0)]">{data.class}</p>
        <p className="text-[12px] text-[var(--color-text-2)] mt-1 text-mono">
          ₹{data.value.toLocaleString('en-IN')} · {data.pct}%
        </p>
      </div>
    );
  }
  return null;
};

const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, pct }) => {
  if (pct < 5) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700} fontFamily="'JetBrains Mono', monospace">
      {pct}%
    </text>
  );
};

export default function AllocationPieChart({ assetClassBreakdown }) {
  return (
    <div className="card p-6 anim-fade-up anim-delay-3">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[15px] font-semibold text-[var(--color-text-0)]">Asset Allocation</h3>
        <span className="section-label">{assetClassBreakdown.length} classes</span>
      </div>

      <div className="flex flex-col items-center">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={assetClassBreakdown}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={105}
              paddingAngle={3}
              dataKey="value"
              labelLine={false}
              label={renderLabel}
              animationBegin={100}
              animationDuration={700}
              stroke="transparent"
            >
              {assetClassBreakdown.map((entry, index) => (
                <Cell key={entry.class} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-3">
          {assetClassBreakdown.map((entry, index) => (
            <div key={entry.class} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <span className="text-[12px] text-[var(--color-text-2)]">{entry.class}</span>
              <span className="text-[12px] font-semibold text-[var(--color-text-1)] text-mono">{entry.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
