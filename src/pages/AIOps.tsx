import { useState, useEffect, useMemo } from 'react';
import { Layout } from '../components/Layout';
import { RunsChart } from '../components/RunsChart';
import { PORTCO_MONITORING } from '../data/aiopsMonitoring';
import { useAuditLog } from '../hooks/useAuditLog';
import type { AgentTrace, MonitoredAgent } from '../data/aiopsMonitoring';

type Period = '7d' | '14d' | '30d';

// ── Formatters ────────────────────────────────────────────────────────────────

function fmtLatency(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}

function fmtCost(usd: number): string {
  return `$${usd.toFixed(2)}`;
}

function fmtTokens(input: number, output: number): string {
  const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
  return `${k(input)} / ${k(output)}`;
}

function fmtTimestamp(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' });
  return `${date}, ${time}`;
}

// ── Small shared components ───────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: 'green' | 'amber' | 'red' | 'blue';
}) {
  const accentClass =
    accent === 'green' ? 'text-green-600'
    : accent === 'amber' ? 'text-amber-500'
    : accent === 'red'   ? 'text-red-600'
    : 'text-bs-navy';
  return (
    <div className="bg-white rounded-lg border border-gray-200 px-4 py-4">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">{label}</p>
      <p className={`text-xl font-bold leading-none ${accentClass}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function TraceBadge({ status }: { status: AgentTrace['status'] }) {
  if (status === 'success') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        Success
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      Error
    </span>
  );
}

function QualityRing({ score }: { score: number }) {
  const color = score >= 85 ? '#16a34a' : score >= 70 ? '#d97706' : '#dc2626';
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width={44} height={44} viewBox="0 0 44 44" className="flex-shrink-0">
      <circle cx={22} cy={22} r={r} fill="none" stroke="#f3f4f6" strokeWidth={4} />
      <circle
        cx={22} cy={22} r={r}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 22 22)"
      />
      <text x={22} y={26} textAnchor="middle" fontSize={11} fontWeight="700" fill={color} fontFamily="system-ui,sans-serif">
        {score}
      </text>
    </svg>
  );
}

// ── Period selector ───────────────────────────────────────────────────────────

const PERIODS: { value: Period; label: string }[] = [
  { value: '7d',  label: '7d'  },
  { value: '14d', label: '14d' },
  { value: '30d', label: '30d' },
];

// ── Main page ─────────────────────────────────────────────────────────────────

export function AIOps() {
  const firstPortco = PORTCO_MONITORING[0];
  const [portcoId,  setPortcoId]  = useState(firstPortco.id);
  const [agentId,   setAgentId]   = useState(firstPortco.agents[0]?.id ?? '');
  const [period,    setPeriod]    = useState<Period>('30d');
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);

  const { auditPageView, auditFilterChip } = useAuditLog();

  useEffect(() => { auditPageView('/aiops'); }, [auditPageView]);

  // When portco changes, reset to its first agent
  useEffect(() => {
    const portco = PORTCO_MONITORING.find((p) => p.id === portcoId);
    if (portco?.agents[0]) setAgentId(portco.agents[0].id);
  }, [portcoId]);

  const portco = PORTCO_MONITORING.find((p) => p.id === portcoId) ?? firstPortco;
  const agent: MonitoredAgent | undefined = portco.agents.find((a) => a.id === agentId);

  const chartData = useMemo(() => {
    if (!agent) return [];
    const days = period === '7d' ? 7 : period === '14d' ? 14 : 30;
    return agent.dailyRuns.slice(-days);
  }, [agent, period]);

  if (!agent) return null;

  const { metrics } = agent;
  const runsToday    = agent.dailyRuns[agent.dailyRuns.length - 1]?.runs ?? 0;
  const runsThisWeek = agent.dailyRuns.slice(-7).reduce((s, d) => s + d.runs, 0);
  const successCount = agent.recentTraces.filter((t) => t.status === 'success').length;
  const errorCount   = agent.recentTraces.length - successCount;

  const qualityAccent: 'green' | 'amber' | 'red' =
    metrics.qualityScore >= 85 ? 'green' : metrics.qualityScore >= 70 ? 'amber' : 'red';
  const successAccent: 'green' | 'amber' | 'red' =
    metrics.successRate >= 95 ? 'green' : metrics.successRate >= 85 ? 'amber' : 'red';

  return (
    <Layout>
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">AIOps — Agent Monitoring</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Trace-level performance visibility across portfolio AI agents
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400 flex-shrink-0 mt-1">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Live · Powered by Langfuse
        </div>
      </div>

      {/* ── Portco + Agent selectors ── */}
      <div className="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Portco */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <label className="text-xs font-medium text-gray-500 whitespace-nowrap">
            Portfolio Co.
          </label>
          <select
            value={portcoId}
            onChange={(e) => {
              setPortcoId(e.target.value);
              auditFilterChip('aiops:portco', e.target.value);
            }}
            className="text-sm font-semibold text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-bs-blue cursor-pointer"
          >
            {PORTCO_MONITORING.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="hidden sm:block h-5 w-px bg-gray-200" />

        {/* Agent tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide flex-1">
          {portco.agents.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setAgentId(a.id);
                auditFilterChip('aiops:agent', a.id);
              }}
              className={`chip flex-shrink-0 ${agentId === a.id ? 'chip-active' : 'chip-inactive'}`}
            >
              {a.name}
            </button>
          ))}
        </div>

        {/* Model badge */}
        <span className="font-mono text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded flex-shrink-0 hidden md:inline">
          {agent.model}
        </span>
      </div>

      {/* ── KPI metrics bar ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        <KpiCard
          label="Total Runs (30d)"
          value={metrics.totalRuns.toLocaleString()}
          sub={`${runsToday} today · ${runsThisWeek} this week`}
        />
        <KpiCard
          label="Avg Latency"
          value={fmtLatency(metrics.avgLatencyMs)}
          sub={`p95: ${fmtLatency(metrics.p95LatencyMs)}`}
        />
        <KpiCard
          label="Est. Total Cost"
          value={fmtCost(metrics.totalCostUsd)}
          sub="last 30 days"
        />
        <KpiCard
          label="Runs Today"
          value={String(runsToday)}
          sub={`${runsThisWeek} this week`}
          accent="blue"
        />
        <div className="bg-white rounded-lg border border-gray-200 px-4 py-4 flex items-center gap-3">
          <QualityRing score={metrics.qualityScore} />
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">Quality</p>
            <p className={`text-xl font-bold leading-none ${qualityAccent === 'green' ? 'text-green-600' : qualityAccent === 'amber' ? 'text-amber-500' : 'text-red-600'}`}>
              {metrics.qualityScore}<span className="text-sm font-normal text-gray-400">/100</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">placeholder score</p>
          </div>
        </div>
        <KpiCard
          label="Success Rate"
          value={`${metrics.successRate}%`}
          sub={`${errorCount} errors in sample`}
          accent={successAccent}
        />
      </div>

      {/* ── Runs over time chart ── */}
      <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
        <div className="flex items-center justify-between mb-4 gap-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Runs Over Time</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {agent.name} · {chartData.reduce((s, d) => s + d.runs, 0).toLocaleString()} runs in period
            </p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {PERIODS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setPeriod(value)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  period === value
                    ? 'bg-bs-blue text-white'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <RunsChart data={chartData} />
      </div>

      {/* ── Recent traces table ── */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Recent Traces</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {agent.recentTraces.length} most recent runs · newest first
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs flex-shrink-0">
            <span className="flex items-center gap-1 text-green-600 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              {successCount} success
            </span>
            <span className="flex items-center gap-1 text-red-600 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              {errorCount} error
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                <th className="text-left py-2.5 pl-5 pr-3 text-xs font-medium text-gray-500 whitespace-nowrap">Trace ID</th>
                <th className="text-left py-2.5 px-3 text-xs font-medium text-gray-500 whitespace-nowrap">Timestamp (UTC)</th>
                <th className="text-left py-2.5 px-3 text-xs font-medium text-gray-500 whitespace-nowrap">Latency</th>
                <th className="text-left py-2.5 px-3 text-xs font-medium text-gray-500 whitespace-nowrap hidden md:table-cell">Tokens (in / out)</th>
                <th className="text-left py-2.5 px-3 text-xs font-medium text-gray-500 whitespace-nowrap hidden sm:table-cell">Cost</th>
                <th className="text-left py-2.5 px-3 pr-5 text-xs font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {agent.recentTraces.map((trace) => {
                const isExpanded = expandedTrace === trace.id;
                const isSlowLatency = trace.latencyMs > 5000;
                return (
                  <>
                    <tr
                      key={trace.id}
                      className={`hover:bg-gray-50 transition-colors ${trace.status === 'error' ? 'cursor-pointer' : ''}`}
                      onClick={() => trace.status === 'error' && setExpandedTrace(isExpanded ? null : trace.id)}
                    >
                      <td className="py-3 pl-5 pr-3">
                        <span className="font-mono text-xs text-gray-500">{trace.id}</span>
                      </td>
                      <td className="py-3 px-3 text-xs text-gray-500 whitespace-nowrap">
                        {fmtTimestamp(trace.timestamp)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-xs font-medium tabular-nums ${isSlowLatency ? 'text-amber-600' : 'text-gray-700'}`}>
                          {fmtLatency(trace.latencyMs)}
                          {isSlowLatency && <span className="ml-1 text-amber-400" title="Slow">⚠</span>}
                        </span>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell">
                        <span className="font-mono text-xs text-gray-500 tabular-nums">
                          {fmtTokens(trace.inputTokens, trace.outputTokens)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-gray-500 tabular-nums hidden sm:table-cell">
                        {fmtCost(trace.costUsd)}
                      </td>
                      <td className="py-3 px-3 pr-5">
                        <div className="flex items-center gap-2">
                          <TraceBadge status={trace.status} />
                          {trace.status === 'error' && (
                            <svg
                              className={`w-3.5 h-3.5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isExpanded && trace.errorMessage && (
                      <tr key={`${trace.id}-err`} className="bg-red-50">
                        <td colSpan={6} className="px-5 py-2.5">
                          <div className="flex items-start gap-2">
                            <svg className="w-3.5 h-3.5 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <p className="text-xs text-red-700 font-mono">{trace.errorMessage}</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
          <span>Showing {agent.recentTraces.length} most recent traces · Source: Langfuse (mock) · Read-only</span>
          <span>Click any error row to see details</span>
        </div>
      </div>
    </Layout>
  );
}
