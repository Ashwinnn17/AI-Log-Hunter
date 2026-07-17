/* ===================================================
   Analytics Page
   6 Recharts visualizations in a responsive grid
   =================================================== */
import { useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  HiOutlineChartBar,
  HiOutlineCpuChip,
  HiOutlineUsers,
  HiOutlineShieldCheck,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
} from 'react-icons/hi2';
import ChartCard from '../../components/ChartCard/ChartCard';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { useAnalytics } from '../../hooks/useAnalytics';
import './Analytics.css';

/* Custom tooltip component for consistent dark-theme look */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{label}</div>
      {payload.map((entry, idx) => (
        <div key={idx} className="custom-tooltip-value" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
}

/* Shared chart styling */
const axisStyle = { fill: '#9CA3AF', fontSize: 11 };
const gridStyle = { stroke: '#374151', strokeDasharray: '3 3' };

export default function Analytics() {
  const { data, loading, fetchAnalytics } = useAnalytics();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading || !data) return <LoadingSpinner text="Loading analytics..." />;

  return (
    <div className="analytics-page">
      <h1>Analytics</h1>
      <p className="analytics-page-subtitle">
        Visual insights from Windows Event Log and Sysmon telemetry data.
      </p>

      <div className="analytics-grid">
        {/* 1. Most Common Event IDs — Vertical Bar */}
        <ChartCard title="Most Common Event IDs" icon={HiOutlineChartBar} delay={0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.eventIdDistribution} layout="vertical" margin={{ left: 120 }}>
              <CartesianGrid {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} />
              <YAxis type="category" dataKey="name" tick={axisStyle} width={110} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Top Processes — Horizontal Bar */}
        <ChartCard title="Top Processes" icon={HiOutlineCpuChip} delay={0.05}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topProcesses} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} />
              <YAxis type="category" dataKey="name" tick={axisStyle} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#EA580C" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Top Users — Bar */}
        <ChartCard title="Top Users" icon={HiOutlineUsers} delay={0.1}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topUsers} layout="vertical" margin={{ left: 140 }}>
              <CartesianGrid {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} />
              <YAxis type="category" dataKey="name" tick={axisStyle} width={130} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#16A34A" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. MITRE ATT&CK Techniques — Bar */}
        <ChartCard title="MITRE ATT&CK Techniques" icon={HiOutlineShieldCheck} delay={0.15}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.mitreTechniques} layout="vertical" margin={{ left: 160 }}>
              <CartesianGrid {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} />
              <YAxis type="category" dataKey="name" tick={axisStyle} width={150} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#7C3AED" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5. Events Over Time — Area */}
        <ChartCard title="Events Over Time" icon={HiOutlineClock} delay={0.2}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.eventsOverTime} margin={{ left: 0 }}>
              <defs>
                <linearGradient id="gradEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAlerts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DC2626" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...gridStyle} />
              <XAxis dataKey="time" tick={axisStyle} />
              <YAxis tick={axisStyle} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="events" stroke="#2563EB" fill="url(#gradEvents)" strokeWidth={2} name="Events" />
              <Area type="monotone" dataKey="alerts" stroke="#DC2626" fill="url(#gradAlerts)" strokeWidth={2} name="Alerts" />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 6. Severity Distribution — Donut */}
        <ChartCard title="Severity Distribution" icon={HiOutlineExclamationTriangle} delay={0.25}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.severityDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={{ stroke: '#6B7280' }}
              >
                {data.severityDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
