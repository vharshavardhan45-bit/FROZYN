'use client';

/**
 * Custom SVG-based charts for progress visualization
 */

// ---- Bar Chart ----
export function BarChart({ data, dataKey = 'reps', labelKey = 'day', color = 'var(--accent-blue)', height = 200 }) {
  if (!data || data.length === 0) return <EmptyChart height={height} />;

  const maxValue = Math.max(...data.map(d => d[dataKey]), 1);
  const barWidth = Math.floor(100 / data.length);

  return (
    <div style={{ width: '100%', height }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${data.length * 60} ${height}`} preserveAspectRatio="none">
        {data.map((d, i) => {
          const barHeight = (d[dataKey] / maxValue) * (height - 40);
          const x = i * 60 + 10;
          const y = height - barHeight - 25;

          return (
            <g key={i}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width="40"
                height={barHeight}
                rx="6"
                fill={d[dataKey] > 0 ? color : 'rgba(255,255,255,0.05)'}
                opacity={d[dataKey] > 0 ? 0.8 : 0.3}
                style={{ transition: 'height 0.5s ease, y 0.5s ease' }}
              />
              {/* Value on top */}
              {d[dataKey] > 0 && (
                <text
                  x={x + 20}
                  y={y - 6}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="var(--font-sans)"
                >
                  {d[dataKey]}
                </text>
              )}
              {/* Label */}
              <text
                x={x + 20}
                y={height - 6}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="11"
                fontFamily="var(--font-sans)"
              >
                {d[labelKey]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ---- Line Chart ----
export function LineChart({ data, dataKey = 'score', labelKey = 'day', color = 'var(--accent-green)', height = 200 }) {
  if (!data || data.length === 0) return <EmptyChart height={height} />;

  const maxValue = Math.max(...data.map(d => d[dataKey]), 1);
  const minValue = 0;
  const range = maxValue - minValue || 1;
  const width = data.length * 60;
  const padding = 30;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1 || 1)) * (width - padding * 2);
    const y = height - padding - ((d[dataKey] - minValue) / range) * (height - padding * 2);
    return { x, y, value: d[dataKey], label: d[labelKey] };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Gradient area path
  const areaD = pathD + ` L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div style={{ width: '100%', height }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
          const y = height - padding - pct * (height - padding * 2);
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill="url(#lineGradient)" />

        {/* Line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill={color} />
            <circle cx={p.x} cy={p.y} r="7" fill={color} opacity="0.2" />
            {/* Value */}
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="10"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              {p.value}
            </text>
          </g>
        ))}

        {/* X-axis labels */}
        {points.map((p, i) => (
          <text
            key={`label-${i}`}
            x={p.x}
            y={height - 6}
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="10"
            fontFamily="var(--font-sans)"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ---- Radial Progress ----
export function RadialProgress({ value = 0, max = 100, size = 100, strokeWidth = 8, color = 'var(--accent-blue)', label }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const safeMax = max > 0 ? max : 100;
  const safeValue = typeof value === 'number' && !isNaN(value) ? value : 0;
  const percentage = Math.max(0, Math.min(safeValue / safeMax, 1));
  const strokeDasharray = `${percentage * circumference} ${circumference}`;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: size * 0.22,
          color: 'var(--text-primary)',
        }}>
          {value}
        </span>
        {label && (
          <span style={{
            fontSize: size * 0.1,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

// ---- Empty Chart ----
function EmptyChart({ height = 200 }) {
  return (
    <div style={{
      width: '100%',
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-muted)',
      fontSize: '0.85rem',
    }}>
      No data yet. Complete a workout to see your progress!
    </div>
  );
}
