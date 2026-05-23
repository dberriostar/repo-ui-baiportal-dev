// ── Types ─────────────────────────────────────────────────────────────────────
// Structured to mirror Langfuse's data model so swapping in a real API is a
// single-file change: replace the generator functions with fetch calls below.

export interface AgentTrace {
  id: string;
  timestamp: string; // ISO 8601
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  status: 'success' | 'error';
  errorMessage?: string;
}

export interface DailyRunCount {
  date: string; // YYYY-MM-DD
  runs: number;
}

export interface MonitoredAgentMetrics {
  totalRuns: number;    // sum over last 30 days
  avgLatencyMs: number;
  p95LatencyMs: number;
  totalCostUsd: number; // estimated from sample traces × run count
  qualityScore: number; // 0–100 placeholder; replace with eval pipeline score
  successRate: number;  // 0–100
}

export interface MonitoredAgent {
  id: string;
  name: string;
  model: string;
  metrics: MonitoredAgentMetrics;
  dailyRuns: DailyRunCount[]; // always 30 entries, oldest first
  recentTraces: AgentTrace[]; // newest first
}

export interface MonitoredPortco {
  id: string;
  name: string;
  agents: MonitoredAgent[];
}

// ── Seeded RNG (Park-Miller LCG) ──────────────────────────────────────────────
// Deterministic across renders. Change a seed constant to reshape mock data.

function makeRng(seed: number) {
  let s = Math.abs(seed) % 2147483647 || 1;
  return {
    next(): number {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    },
    int(min: number, max: number): number {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },
    float(min: number, max: number): number {
      return this.next() * (max - min) + min;
    },
  };
}

// ── Daily run generator ───────────────────────────────────────────────────────

interface RunProfile {
  seed: number;
  weekdayRange: [number, number];
  weekendRange: [number, number];
  trendFactor: number; // fractional growth across 30 days e.g. 0.2 = +20%
}

const WINDOW_START = '2026-04-19'; // 30 days back from 2026-05-18 (a Sunday)
const WINDOW_DAYS  = 30;

function generateDailyRuns(profile: RunProfile): DailyRunCount[] {
  const rng   = makeRng(profile.seed);
  const start = new Date(WINDOW_START);
  const out: DailyRunCount[] = [];

  for (let i = 0; i < WINDOW_DAYS; i++) {
    const d   = new Date(start);
    d.setDate(d.getDate() + i);
    const dow  = d.getDay();
    const isWk = dow === 0 || dow === 6;

    const [lo, hi] = isWk ? profile.weekendRange : profile.weekdayRange;
    const trend    = 1 + (i / (WINDOW_DAYS - 1)) * profile.trendFactor;
    const runs     = Math.max(0, Math.round(rng.int(lo, hi) * trend));

    out.push({ date: d.toISOString().split('T')[0], runs });
  }
  return out;
}

// ── Trace generator ───────────────────────────────────────────────────────────

interface TraceProfile {
  seed: number;
  latencyRange: [number, number];
  spikeProb: number;   // probability of a 2–3× latency spike
  inputRange:  [number, number]; // tokens
  outputRange: [number, number]; // tokens
  errorRate: number;
  inputCostPerToken:  number; // USD
  outputCostPerToken: number; // USD
}

const TRACE_ERROR_MESSAGES = [
  'Rate limit exceeded — retry after 60s',
  'Token limit exceeded for this request',
  'Tool call failed: Monday.com connection timeout',
  'Invalid JSON in model response',
  'Context length exceeded',
];

const ANCHOR_TIME = new Date('2026-05-18T14:00:00Z').getTime();

function generateTraces(_agentId: string, profile: TraceProfile, count = 25): AgentTrace[] {
  const rng    = makeRng(profile.seed + 9000);
  const window = 72 * 60 * 60 * 1000; // spread over last 72 h

  return Array.from({ length: count }, (_, i) => {
    const ts           = new Date(ANCHOR_TIME - rng.float(0, window)).toISOString();
    const isSpike      = rng.next() < profile.spikeProb;
    const baseLatency  = rng.int(profile.latencyRange[0], profile.latencyRange[1]);
    const latencyMs    = isSpike ? Math.round(baseLatency * (2 + rng.next())) : baseLatency;
    const inputTokens  = rng.int(profile.inputRange[0],  profile.inputRange[1]);
    const outputTokens = rng.int(profile.outputRange[0], profile.outputRange[1]);
    const costUsd      = parseFloat(
      (inputTokens * profile.inputCostPerToken + outputTokens * profile.outputCostPerToken).toFixed(4),
    );
    const isError      = rng.next() < profile.errorRate;

    // Stable short hex ID from seed + index
    const id = `trc_${(profile.seed * 1000 + i).toString(16).padStart(8, '0')}`;

    return {
      id,
      timestamp: ts,
      latencyMs,
      inputTokens,
      outputTokens,
      costUsd,
      status:       isError ? 'error' : 'success',
      errorMessage: isError
        ? TRACE_ERROR_MESSAGES[rng.int(0, TRACE_ERROR_MESSAGES.length - 1)]
        : undefined,
    } satisfies AgentTrace;
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// ── Metrics derivation ────────────────────────────────────────────────────────

function deriveMetrics(
  daily:        DailyRunCount[],
  traces:       AgentTrace[],
  qualityScore: number,
): MonitoredAgentMetrics {
  const totalRuns    = daily.reduce((s, d) => s + d.runs, 0);
  const latencies    = [...traces.map((t) => t.latencyMs)].sort((a, b) => a - b);
  const avgLatencyMs = Math.round(latencies.reduce((s, l) => s + l, 0) / latencies.length);
  const p95LatencyMs = latencies[Math.floor(latencies.length * 0.95)] ?? avgLatencyMs;
  const avgCost      = traces.reduce((s, t) => s + t.costUsd, 0) / traces.length;
  const totalCostUsd = parseFloat((avgCost * totalRuns).toFixed(2));
  const successCount = traces.filter((t) => t.status === 'success').length;
  const successRate  = parseFloat(((successCount / traces.length) * 100).toFixed(1));

  return { totalRuns, avgLatencyMs, p95LatencyMs, totalCostUsd, qualityScore, successRate };
}

// ── Agent data ────────────────────────────────────────────────────────────────

const marketingDaily  = generateDailyRuns({ seed: 101, weekdayRange: [22, 44], weekendRange: [4, 11],  trendFactor: 0.18 });
const supportDaily    = generateDailyRuns({ seed: 102, weekdayRange: [62, 94], weekendRange: [28, 52], trendFactor: 0.05 });
const interviewDaily  = generateDailyRuns({ seed: 103, weekdayRange: [6, 15],  weekendRange: [0, 2],   trendFactor: 0.25 });

const marketingTraces = generateTraces('arden-marketing', {
  seed: 201, latencyRange: [1800, 3200], spikeProb: 0.08,
  inputRange: [400, 1800], outputRange: [300, 1400], errorRate: 0.06,
  inputCostPerToken: 0.000003, outputCostPerToken: 0.000015,
});
const supportTraces   = generateTraces('arden-support', {
  seed: 202, latencyRange: [800, 2200], spikeProb: 0.04,
  inputRange: [150, 800], outputRange: [100, 600], errorRate: 0.025,
  inputCostPerToken: 0.0000008, outputCostPerToken: 0.000004,
});
const interviewTraces = generateTraces('arden-interview', {
  seed: 203, latencyRange: [3800, 7200], spikeProb: 0.12,
  inputRange: [800, 3500], outputRange: [600, 2800], errorRate: 0.10,
  inputCostPerToken: 0.000015, outputCostPerToken: 0.000075,
});

// ── Exported dataset ──────────────────────────────────────────────────────────
// TODO: replace generator calls above with Langfuse API fetches when available.

export const PORTCO_MONITORING: MonitoredPortco[] = [
  {
    id: 'arden',
    name: 'Arden University',
    agents: [
      {
        id:    'arden-marketing',
        name:  'Marketing Agent',
        model: 'claude-sonnet-4-6',
        metrics:      deriveMetrics(marketingDaily,  marketingTraces,  87),
        dailyRuns:    marketingDaily,
        recentTraces: marketingTraces,
      },
      {
        id:    'arden-support',
        name:  'Student Inbound Support',
        model: 'claude-haiku-4-5',
        metrics:      deriveMetrics(supportDaily,  supportTraces,  91),
        dailyRuns:    supportDaily,
        recentTraces: supportTraces,
      },
      {
        id:    'arden-interview',
        name:  'AI Interview',
        model: 'claude-opus-4-7',
        metrics:      deriveMetrics(interviewDaily,  interviewTraces,  78),
        dailyRuns:    interviewDaily,
        recentTraces: interviewTraces,
      },
    ],
  },
];
