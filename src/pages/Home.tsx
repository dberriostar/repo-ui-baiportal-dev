import { useState, useEffect, useMemo } from 'react';
import { Layout } from '../components/Layout';
import { AgentCard } from '../components/AgentCard';
import { AGENTS } from '../data/agents';
import { useAuditLog } from '../hooks/useAuditLog';
import { AgentCategory } from '../types';

type FilterCategory = 'all' | AgentCategory;

const CATEGORIES: { value: FilterCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'research', label: 'Research' },
  { value: 'reporting', label: 'Reporting' },
  { value: 'operations', label: 'Operations' },
  { value: 'analysis', label: 'Analysis' },
];

const STATS = [
  { label: 'BAI Agents in Catalog', value: AGENTS.length.toString() },
  { label: 'Total Runs This Month', value: '247' },
  { label: 'Active Users This Month', value: '18' },
  { label: 'In Development', value: '4' },
];

export function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FilterCategory>('all');
  const { auditPageView, auditFilterChip, auditSearch } = useAuditLog();

  useEffect(() => {
    auditPageView('/');
  }, [auditPageView]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return AGENTS.filter((agent) => {
      const matchesCategory = category === 'all' || agent.category === category;
      const matchesSearch =
        !q ||
        agent.name.toLowerCase().includes(q) ||
        agent.shortDescription.toLowerCase().includes(q) ||
        agent.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  function handleCategoryChange(val: FilterCategory) {
    setCategory(val);
    auditFilterChip('home', val);
  }

  function handleSearchChange(val: string) {
    setSearch(val);
    if (val.length > 2) auditSearch(val);
  }

  return (
    <Layout>
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {STATS.map((stat) => (
          <div key={stat.label} className="stat-card">
            <p className="text-2xl font-bold text-bs-navy">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1 leading-snug">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search agents by name, category, or description…"
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-bs-blue focus:border-transparent"
        />
      </div>

      {/* Category chips */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => handleCategoryChange(cat.value)}
            className={`chip flex-shrink-0 ${category === cat.value ? 'chip-active' : 'chip-inactive'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results count */}
      {(search || category !== 'all') && (
        <p className="text-sm text-gray-500 mb-4">
          {filtered.length} agent{filtered.length !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Agent grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-10 h-10 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
          </svg>
          <p className="text-sm">No agents match your search.</p>
          <button
            onClick={() => { setSearch(''); setCategory('all'); }}
            className="text-bs-blue text-sm mt-2 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </Layout>
  );
}
