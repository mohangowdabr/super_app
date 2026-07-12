import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const SOURCE_COLORS = ['#6366f1', '#38bdf8', '#a78bfa', '#fbbf24'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card-flush px-4 py-3">
        <p className="text-[13px] font-semibold text-[var(--color-text-0)]">{label}</p>
        <p className="text-[12px] text-[var(--color-text-2)] mt-1 text-mono">
          ₹{payload[0].value.toLocaleString('en-IN')}
        </p>
      </div>
    );
  }
  return null;
};

export default function SourceBarChart({ sourceBreakdown }) {
  const chartData = sourceBreakdown.map(s => ({
    ...s,
    shortName: s.source.replace(/\s*\(.*\)\s*/g, ''),
  }));

  return (
    <div className="card p-6 anim-fade-up anim-delay-4">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[15px] font-semibold text-[var(--color-text-0)]">Value by Source</h3>
        <span className="section-label">{sourceBreakdown.length} sources</span>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={chartData} barSize={36}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
          <XAxis
            dataKey="shortName"
            tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#475569', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} animationBegin={300} animationDuration={700}>
            {chartData.map((entry, index) => (
              <Cell key={entry.source} fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Source list */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        {sourceBreakdown.map((s, i) => (
          <div key={s.source} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/[0.015]">
            <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: SOURCE_COLORS[i % SOURCE_COLORS.length] }} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[var(--color-text-3)] truncate">{s.source}</p>
              <p className="text-[13px] font-semibold text-[var(--color-text-0)] text-mono">₹{s.value.toLocaleString('en-IN')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
