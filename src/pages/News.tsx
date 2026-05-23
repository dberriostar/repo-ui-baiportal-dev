import { useState, useEffect, useMemo } from 'react';
import { Layout } from '../components/Layout';
import { NEWS_ITEMS } from '../data/news';
import { useAuditLog } from '../hooks/useAuditLog';

// TODO: Replace with live feed (RSS, NewsAPI, or manual curation)

const ALL_CATEGORIES = ['All', 'LLMs', 'Enterprise AI', 'Portfolio Relevance', 'Gaming', 'EdTech', 'Auto'];

function SourceAvatar({ initials }: { initials: string }) {
  return (
    <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
      <span className="text-gray-500 text-xs font-semibold">{initials}</span>
    </div>
  );
}

export function News() {
  const [activeCategory, setActiveCategory] = useState('All');
  const { auditPageView, auditFilterChip } = useAuditLog();

  useEffect(() => {
    auditPageView('/news');
  }, [auditPageView]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return NEWS_ITEMS;
    return NEWS_ITEMS.filter((item) => item.categories.includes(activeCategory));
  }, [activeCategory]);

  function handleCategory(cat: string) {
    setActiveCategory(cat);
    auditFilterChip('news', cat);
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Trending in AI</h1>
        <p className="text-sm text-gray-500">
          AI industry news curated for Brightstar's portfolio and investment focus.
        </p>
      </div>

      {/* Category filter chips */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategory(cat)}
            className={`chip flex-shrink-0 ${activeCategory === cat ? 'chip-active' : 'chip-inactive'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          No news items for this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 hover:shadow-md hover:border-gray-300 transition-shadow duration-150"
            >
              <div className="flex items-start gap-3">
                <SourceAvatar initials={item.sourceInitials} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-1">
                    {item.headline}
                  </h2>
                  <p className="text-xs text-gray-400">
                    {item.source} · {new Date(item.publishDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                {item.summary}
              </p>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.portfolioRelevance && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-bs-blue/10 text-bs-blue">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      Portfolio Relevance
                      {item.portfolioTags && item.portfolioTags.length > 0 && (
                        <span className="text-bs-blue/70">· {item.portfolioTags.join(', ')}</span>
                      )}
                    </span>
                  )}
                </div>
                <a
                  href={item.url}
                  className="text-xs text-bs-blue hover:underline flex-shrink-0"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read more →
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </Layout>
  );
}
