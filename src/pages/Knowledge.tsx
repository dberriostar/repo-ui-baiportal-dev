import { useState, useEffect, useRef, FormEvent } from 'react';
import { Layout } from '../components/Layout';
import { searchKnowledge, askAI } from '../services/gleanService';
import { useAuditLog } from '../hooks/useAuditLog';
import type { GleanSearchResponse, GleanSearchResult } from '../services/gleanService';

// ── Datasource config ─────────────────────────────────────────────────────────

const SOURCES = [
  { id: 'confluence',  label: 'Confluence',   badgeClass: 'bg-blue-100 text-blue-700',     dotClass: 'bg-blue-500' },
  { id: 'sharepoint',  label: 'SharePoint',   badgeClass: 'bg-emerald-100 text-emerald-700', dotClass: 'bg-emerald-500' },
  { id: 'gdrive',      label: 'Google Drive', badgeClass: 'bg-amber-100 text-amber-700',   dotClass: 'bg-amber-500' },
  { id: 'notion',      label: 'Notion',       badgeClass: 'bg-gray-900 text-white',         dotClass: 'bg-gray-300' },
] as const;

type SourceId = typeof SOURCES[number]['id'];

function getSourceConfig(datasource: string) {
  return SOURCES.find((s) => s.id === datasource) ?? {
    id: datasource,
    label: datasource,
    badgeClass: 'bg-gray-100 text-gray-600',
    dotClass: 'bg-gray-400',
  };
}

// ── Formatters ────────────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function fmtObjectType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

// ── Source badge ──────────────────────────────────────────────────────────────

function SourceBadge({ datasource }: { datasource: string }) {
  const cfg = getSourceConfig(datasource);
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cfg.badgeClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass} flex-shrink-0`} />
      {cfg.label}
    </span>
  );
}

// ── Result card ───────────────────────────────────────────────────────────────

function ResultCard({ result, query }: { result: GleanSearchResult; query: string }) {
  const snippet = result.snippets[0]?.snippet ?? '';

  // Bold-highlight matched query terms in snippet
  function highlight(text: string): string {
    if (!query.trim()) return text;
    const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="bg-yellow-100 text-yellow-900 rounded px-0.5">$1</mark>');
  }

  return (
    <article className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md hover:border-gray-300 transition-all duration-150 group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <SourceBadge datasource={result.metadata.datasource} />
          <div className="min-w-0 flex-1">
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gray-900 text-sm hover:text-bs-blue transition-colors leading-snug flex items-center gap-1.5 group-hover:text-bs-blue"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="truncate">{result.title}</span>
              <svg className="w-3 h-3 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-bs-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400 flex-wrap">
              <span className="font-medium text-gray-600">{result.metadata.author.name}</span>
              <span>·</span>
              <span>{result.metadata.container}</span>
              <span>·</span>
              <span>{fmtObjectType(result.metadata.objectType)}</span>
              <span>·</span>
              <span>Updated {fmtDate(result.metadata.updateTime)}</span>
            </div>
          </div>
        </div>

        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 text-gray-300 hover:text-bs-blue transition-colors mt-0.5"
          aria-label={`Open ${result.title}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>

      {snippet && (
        <p
          className="text-sm text-gray-600 mt-2.5 leading-relaxed line-clamp-2"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: highlight(snippet) }}
        />
      )}
    </article>
  );
}

// ── Ask AI panel ──────────────────────────────────────────────────────────────

function AskAIPanel() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleAsk(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setAnswer(null);
    try {
      const result = await askAI(question.trim());
      setAnswer(result);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg border border-bs-blue/30 overflow-hidden mb-6">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-bs-blue/5 border-b border-bs-blue/20">
        <svg className="w-4 h-4 text-bs-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <span className="text-xs font-semibold text-bs-blue uppercase tracking-wide">Ask AI</span>
        <span className="text-xs text-gray-400 ml-1">— Powered by Glean</span>
      </div>

      {/* Input */}
      <form onSubmit={handleAsk} className="flex items-center gap-3 px-4 py-3">
        <input
          ref={inputRef}
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about your knowledge base…"
          className="flex-1 text-sm text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none"
        />
        <button
          type="submit"
          disabled={!question.trim() || loading}
          className="btn-primary text-xs py-1.5 px-3 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
              Thinking…
            </span>
          ) : 'Ask'}
        </button>
      </form>

      {/* Answer */}
      {answer && (
        <div className="px-4 pb-4 pt-1 border-t border-gray-100">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-bs-blue flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-700 leading-relaxed">{answer}</p>
              <p className="text-xs text-gray-400 mt-2">
                Hardcoded response · Glean Chat API integration planned for v2.0
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function Knowledge() {
  const [submittedQuery] = useState('');
  const [activeSources, setActiveSources] = useState<SourceId[]>([]);
  const [response, setResponse] = useState<GleanSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const { auditPageView, auditFilterChip } = useAuditLog();

  // Run empty search on mount to populate results
  useEffect(() => {
    auditPageView('/knowledge');
    runSearch('', []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runSearch(q: string, sources: SourceId[]) {
    setLoading(true);
    try {
      const result = await searchKnowledge(q, sources.length > 0 ? sources : undefined);
      setResponse(result);
    } finally {
      setLoading(false);
    }
  }

  function toggleSource(id: SourceId) {
    const next = activeSources.includes(id)
      ? activeSources.filter((s) => s !== id)
      : [...activeSources, id];
    setActiveSources(next);
    auditFilterChip('knowledge:source', id);
    runSearch(submittedQuery, next);
  }

  const results = response?.results ?? [];

  return (
    <Layout>
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Knowledge Portal</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Search across Confluence, SharePoint, Google Drive, and Notion
        </p>
      </div>

      {/* Ask AI */}
      <AskAIPanel />

      {/* Source filter chips */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto scrollbar-hide pb-0.5">
        <span className="text-xs text-gray-400 font-medium flex-shrink-0">Sources:</span>
        {SOURCES.map((src) => {
          const active = activeSources.includes(src.id);
          return (
            <button
              key={src.id}
              onClick={() => toggleSource(src.id)}
              className={`chip flex-shrink-0 ${active ? 'chip-active' : 'chip-inactive'}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full mr-1 flex-shrink-0 ${active ? 'bg-white' : src.dotClass}`} />
              {src.label}
            </button>
          );
        })}
        {activeSources.length > 0 && (
          <button
            onClick={() => { setActiveSources([]); runSearch(submittedQuery, []); }}
            className="text-xs text-gray-400 hover:text-gray-600 flex-shrink-0 ml-1"
          >
            Clear
          </button>
        )}
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
              Searching…
            </span>
          ) : (
            <>
              <span className="font-medium text-gray-700">{results.length}</span>{' '}
              {results.length === 1 ? 'result' : 'results'}
              {submittedQuery && (
                <> for <span className="font-medium text-gray-700">"{submittedQuery}"</span></>
              )}
              {activeSources.length > 0 && (
                <> in <span className="font-medium text-gray-700">{activeSources.join(', ')}</span></>
              )}
            </>
          )}
        </p>
        {response && (
          <p className="text-xs text-gray-400 hidden sm:block">
            Request ID: <span className="font-mono">{response.requestID}</span>
          </p>
        )}
      </div>

      {/* Results list */}
      {!loading && results.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 py-16 text-center">
          <svg className="w-10 h-10 mx-auto mb-3 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-gray-500 mb-1">No results found</p>
          <p className="text-xs text-gray-400">
            Try a different search term or clear the source filter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result) => (
            <ResultCard key={result.metadata.documentId} result={result} query={submittedQuery} />
          ))}
        </div>
      )}

      {/* Footer note */}
      {results.length > 0 && !loading && (
        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
          <span>
            Showing {results.length} of {results.length} results
            {response && !response.hasMoreResults && ' · All results loaded'}
          </span>
          <span>Glean integration · Mock data · Read-only</span>
        </div>
      )}
    </Layout>
  );
}
