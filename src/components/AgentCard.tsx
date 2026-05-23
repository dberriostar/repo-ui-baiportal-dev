import { useNavigate } from 'react-router-dom';
import { Agent } from '../types';
import { useLaunchAgent } from '../hooks/useLaunchAgent';

const CATEGORY_LABELS: Record<string, string> = {
  research: 'Research',
  reporting: 'Reporting',
  operations: 'Operations',
  analysis: 'Analysis',
  other: 'Other',
};

interface AgentCardProps {
  agent: Agent;
  lastRun?: string;
  compact?: boolean;
}

function StatusBadge({ status }: { status: Agent['status'] }) {
  if (status === 'active') return <span className="badge-active">Active</span>;
  if (status === 'beta') return <span className="badge-beta">Beta</span>;
  return <span className="badge-coming-soon">Coming Soon</span>;
}

export function AgentCard({ agent, lastRun, compact }: AgentCardProps) {
  const navigate = useNavigate();
  const { launch } = useLaunchAgent();

  const isInteractive = agent.status !== 'coming-soon';

  function handleCardClick(e: React.MouseEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    if (isInteractive) navigate(`/agents/${agent.id}`);
  }

  function handleLaunch(e: React.MouseEvent) {
    e.stopPropagation();
    launch(agent.id, agent.prompt);
  }

  return (
    <div
        onClick={handleCardClick}
        className={`bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 transition-shadow duration-150 ${
          isInteractive
            ? 'cursor-pointer hover:shadow-md hover:border-gray-300'
            : 'opacity-60 cursor-not-allowed'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug">{agent.name}</h3>
          <StatusBadge status={agent.status} />
        </div>

        <div className="flex items-center gap-2">
          <span className="chip chip-inactive text-xs py-0.5 px-2 cursor-default">
            {CATEGORY_LABELS[agent.category]}
          </span>
          {lastRun && (
            <span className="text-xs text-gray-400">Last run: {lastRun}</span>
          )}
        </div>

        <p className="text-sm text-gray-600 line-clamp-2">{agent.shortDescription}</p>

        {!compact && (
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
            <div>
              <span className="font-medium text-gray-700 block mb-0.5">Input</span>
              {agent.inputs.length === 0 ? 'None' : agent.inputs.map((i) => i.name).join(', ')}
            </div>
            <div>
              <span className="font-medium text-gray-700 block mb-0.5">Output</span>
              {agent.outputs.map((o) => o.name).join(', ')}
            </div>
          </div>
        )}

        {isInteractive && (
          <button
            onClick={handleLaunch}
            className="btn-primary w-full mt-1 text-xs py-2 gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Launch Agent
          </button>
        )}

        {!isInteractive && (
          <div className="w-full mt-1 text-center text-xs text-gray-400 py-2 rounded-md border border-dashed border-gray-200">
            Coming Soon · v2.0
          </div>
        )}
      </div>
  );
}
