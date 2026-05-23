// TODO: Replace with live feed (RSS, NewsAPI, or manual curation)
import { NewsItem } from '../types';

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'news-001',
    headline: 'OpenAI Releases GPT-5 with Extended Reasoning and Real-Time Web Access',
    source: 'The Verge',
    sourceInitials: 'TV',
    publishDate: '2026-05-16',
    summary:
      'OpenAI launched GPT-5, featuring significantly improved multi-step reasoning, real-time web browsing, and a new "deep research" mode. Enterprise pricing tiers announced with volume discounts for existing Azure customers.',
    categories: ['LLMs', 'Enterprise AI'],
    portfolioRelevance: false,
    url: '#',
  },
  {
    id: 'news-002',
    headline: 'AI Adoption in UK Higher Education Accelerates as Institutions Pilot Personalised Learning Tools',
    source: 'Times Higher Education',
    sourceInitials: 'THE',
    publishDate: '2026-05-14',
    summary:
      'Several UK universities are piloting generative AI tools for adaptive curriculum delivery and student engagement. Early results show a 23% improvement in course completion rates at distance-learning institutions — directly relevant to Arden\'s strategic roadmap.',
    categories: ['EdTech', 'Portfolio Relevance'],
    portfolioRelevance: true,
    portfolioTags: ['Arden'],
    url: '#',
  },
  {
    id: 'news-003',
    headline: 'Google Unveils Gemini 2.0 Ultra: Multimodal Reasoning at Scale',
    source: 'TechCrunch',
    sourceInitials: 'TC',
    publishDate: '2026-05-13',
    summary:
      'Google DeepMind announced Gemini 2.0 Ultra with native multimodal input across text, image, video, and audio. The model outperforms GPT-4o on key enterprise benchmarks and integrates natively into Google Workspace.',
    categories: ['LLMs', 'Enterprise AI'],
    portfolioRelevance: false,
    url: '#',
  },
  {
    id: 'news-004',
    headline: 'AI-Driven Vehicle Valuation Tools Reshape the B2B Auto Auction Sector',
    source: 'Automotive News',
    sourceInitials: 'AN',
    publishDate: '2026-05-12',
    summary:
      'B2B auto remarketing platforms are deploying AI valuation engines that reduce pricing variance by up to 40%. Three major auction groups have deployed ML-based lot pricing, creating competitive pressure on traditional appraisal workflows — a key space for AAAG.',
    categories: ['Auto', 'Portfolio Relevance'],
    portfolioRelevance: true,
    portfolioTags: ['AAAG'],
    url: '#',
  },
  {
    id: 'news-005',
    headline: 'Anthropic Launches Claude 4 Opus with 200K Context and Agent-Native Architecture',
    source: 'Wired',
    sourceInitials: 'WD',
    publishDate: '2026-05-11',
    summary:
      'Anthropic released Claude 4 Opus, featuring a 200K token context window, native multi-agent orchestration, and improved instruction-following. Positioned as the leading enterprise model for complex, long-horizon reasoning tasks.',
    categories: ['LLMs', 'Enterprise AI'],
    portfolioRelevance: false,
    url: '#',
  },
  {
    id: 'news-006',
    headline: 'Gaming Industry Embraces Generative AI for Personalised Player Experiences',
    source: 'GamesIndustry.biz',
    sourceInitials: 'GI',
    publishDate: '2026-05-10',
    summary:
      'Casino gaming operators and EGM manufacturers are deploying AI systems for dynamic game balancing, personalised bonus offers, and real-time player analytics. Several AGS competitors have announced AI-native product roadmaps for 2026–2027.',
    categories: ['Gaming', 'Portfolio Relevance'],
    portfolioRelevance: true,
    portfolioTags: ['PlayAGS'],
    url: '#',
  },
  {
    id: 'news-007',
    headline: 'Microsoft Copilot for M365 Hits 100M Users — Enterprise AI Now Mainstream',
    source: 'ZDNet',
    sourceInitials: 'ZD',
    publishDate: '2026-05-08',
    summary:
      'Microsoft confirmed that Copilot for Microsoft 365 has surpassed 100 million active users globally. Productivity gains reported at 2–4 hours per user per week. New admin controls for enterprise data governance released alongside the announcement.',
    categories: ['Enterprise AI'],
    portfolioRelevance: false,
    url: '#',
  },
  {
    id: 'news-008',
    headline: 'A16z Report: Enterprise AI Agents Are the Fastest-Growing Software Category in 2026',
    source: 'Andreessen Horowitz',
    sourceInitials: 'a16z',
    publishDate: '2026-05-06',
    summary:
      'A new a16z report identifies agentic AI platforms as the fastest-growing enterprise software category, with 340% YoY growth in deployments. Key use cases: knowledge work automation, portfolio monitoring, and internal ops tooling — all core to Brightstar\'s AI strategy.',
    categories: ['LLMs', 'Enterprise AI'],
    portfolioRelevance: false,
    url: '#',
  },
];
