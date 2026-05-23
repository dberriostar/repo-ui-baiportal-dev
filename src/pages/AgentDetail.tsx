import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { AgentCard } from '../components/AgentCard';
import { getAgentById, getRelatedAgents } from '../data/agents';
import { useLaunchAgent } from '../hooks/useLaunchAgent';
import { useAuditLog } from '../hooks/useAuditLog';

const CATEGORY_LABELS: Record<string, string> = {
  research: 'Research',
  reporting: 'Reporting',
  operations: 'Operations',
  analysis: 'Analysis',
  other: 'Other',
};

export function AgentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const agent = id ? getAgentById(id) : undefined;
  const { launch } = useLaunchAgent();
  const { auditPageView } = useAuditLog();
  const [selectedMode, setSelectedMode] = useState<string | undefined>(
    agent?.modes?.[0],
  );

  useEffect(() => {
    if (agent) auditPageView(`/agents/${agent.id}`);
  }, [agent, auditPageView]);

  if (!agent) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-gray-500 mb-4">Agent not found.</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Catalog
          </button>
        </div>
      </Layout>
    );
  }

  const relatedAgents = getRelatedAgents(agent.relatedAgents ?? []);
  const currentPrompt = agent.modes && selectedMode
    ? agent.prompt.replace('[mode]', selectedMode)
    : agent.prompt;

  function handleLaunch() {
    launch(agent!.id, agent!.prompt, selectedMode);
  }

  return (
    <Layout>

      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-bs-blue transition-colors">BAI Agents</Link>
        <span>/</span>
        <span>{CATEGORY_LABELS[agent.category]}</span>
        <span>/</span>
        <span className="text-gray-900 font-medium">{agent.name}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — main content (70%) */}
        <div className="flex-1 min-w-0">
          {/* Agent header */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h1 className="text-xl font-bold text-gray-900">{agent.name}</h1>
              <div className="flex items-center gap-2 flex-shrink-0">
                {agent.status === 'active' && <span className="badge-active">Active</span>}
                {agent.status === 'beta' && <span className="badge-beta">Beta</span>}
                {agent.status === 'coming-soon' && <span className="badge-coming-soon">Coming Soon</span>}
                <span className="chip chip-inactive text-xs py-0.5 px-2 cursor-default">
                  {CATEGORY_LABELS[agent.category]}
                </span>
              </div>
            </div>
            <p className="text-gray-600 leading-relaxed">{agent.description}</p>
          </div>

          {/* Inputs / Outputs table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Inputs & Outputs</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 w-16">Type</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 w-32">Name</th>
                    <th className="text-left py-2 font-medium text-gray-500">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {agent.inputs.length === 0 ? (
                    <tr>
                      <td className="py-2.5 pr-4">
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">Input</span>
                      </td>
                      <td className="py-2.5 pr-4 text-gray-500" colSpan={2}>None required</td>
                    </tr>
                  ) : (
                    agent.inputs.map((input) => (
                      <tr key={input.name}>
                        <td className="py-2.5 pr-4">
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">Input</span>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-gray-700">{input.name}</td>
                        <td className="py-2.5 text-gray-600">{input.description}</td>
                      </tr>
                    ))
                  )}
                  {agent.outputs.map((output) => (
                    <tr key={output.name}>
                      <td className="py-2.5 pr-4">
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700">Output</span>
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-gray-700">{output.name}</td>
                      <td className="py-2.5 text-gray-600">{output.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Usage notes */}
          {agent.usageNotes && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">Usage Notes</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{agent.usageNotes}</p>
            </div>
          )}

          {/* Related agents */}
          {relatedAgents.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Related Agents</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedAgents.slice(0, 2).map((related) => (
                  <AgentCard key={related.id} agent={related} compact />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar (30%) */}
        <aside className="lg:w-72 xl:w-80 flex-shrink-0">
          <div className="bg-white rounded-lg border border-gray-200 p-5 mb-4 sticky top-24">
            {/* Owner */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-9 h-9 rounded-full bg-bs-navy flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-semibold">
                  {agent.owner.split(' ').map((n) => n[0]).join('')}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{agent.owner}</p>
                <p className="text-xs text-gray-500 truncate">{agent.ownerEmail}</p>
              </div>
            </div>

            {/* Meta */}
            <dl className="space-y-3 mb-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Status</dt>
                <dd>
                  {agent.status === 'active' && <span className="badge-active">Active</span>}
                  {agent.status === 'beta' && <span className="badge-beta">Beta</span>}
                  {agent.status === 'coming-soon' && <span className="badge-coming-soon">Coming Soon</span>}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Category</dt>
                <dd className="text-gray-700 font-medium">{CATEGORY_LABELS[agent.category]}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Last Updated</dt>
                <dd className="text-gray-700">{new Date(agent.lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Wireframe</dt>
                <dd>
                  {agent.wireframeUrl ? (
                    <a
                      href={agent.wireframeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-bs-blue hover:underline text-sm"
                    >
                      View →
                    </a>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </dd>
              </div>
            </dl>

            {/* CEO Report mode selector */}
            {agent.modes && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Report Mode</p>
                <div className="flex flex-wrap gap-1.5">
                  {agent.modes.map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setSelectedMode(mode)}
                      className={`chip text-xs py-1 px-2.5 ${
                        selectedMode === mode ? 'chip-active' : 'chip-inactive'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Prompt preview */}
            <div className="bg-gray-50 rounded-md p-3 mb-4 font-mono text-xs text-gray-600 break-all leading-relaxed">
              {currentPrompt}
            </div>

            {agent.status !== 'coming-soon' ? (
              <button onClick={handleLaunch} className="btn-primary w-full mb-3 gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Launch Agent
              </button>
            ) : (
              <div className="w-full py-2 text-center text-xs text-gray-400 rounded-md border border-dashed border-gray-200 mb-3">
                Coming Soon · v2.0
              </div>
            )}

            <a
              href={`mailto:HMontoya@brightstar.ai?subject=Issue with ${encodeURIComponent(agent.name)}`}
              className="block text-center text-xs text-gray-400 hover:text-bs-blue transition-colors"
            >
              Report an issue
            </a>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
