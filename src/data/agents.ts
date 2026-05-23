import { Agent } from '../types';

export const AGENTS: Agent[] = [
  {
    id: 'newsletter-agent',
    name: 'Newsletter Agent',
    category: 'reporting',
    status: 'active',
    shortDescription: 'Generates a curated AI newsletter summary for any topic in seconds.',
    description:
      'The Newsletter Agent takes an AI topic or theme and produces a structured weekly newsletter summary — including key developments, notable announcements, and industry commentary. Ideal for team updates, portfolio briefings, or executive distribution.',
    inputs: [
      { name: 'topic', type: 'string', description: 'The AI topic or theme to cover (e.g. "AI in education", "LLM reasoning")' },
    ],
    outputs: [
      { name: 'newsletter_summary', type: 'markdown', description: 'Formatted newsletter-style summary with sections and highlights' },
    ],
    prompt: 'Generate a newsletter summary for the week covering: [topic]',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-05-01',
    usageNotes:
      'Replace [topic] with your desired theme before pasting into Cowork. For portco-specific newsletters, prefix the topic with the company name (e.g. "AI tools relevant to Arden University").',
    relatedAgents: ['ceo-report-agent', 'portco-news-digest'],
    portcos: ['arden', 'aaag', 'playags'],
    wireframeUrl: 'https://placeholder.example.com/wireframes/newsletter-agent',
  },
  {
    id: 'ceo-report-agent',
    name: 'CEO Report Agent',
    category: 'reporting',
    status: 'active',
    shortDescription: 'Generates a structured CEO-ready intelligence report for any portfolio company.',
    description:
      'The CEO Report Agent produces a comprehensive executive-level intelligence report for a specified portfolio company. Reports cover workstream health, key blockers, recent activity, and strategic highlights. Choose the report mode to target a specific portco or run a full cross-portfolio view.',
    inputs: [],
    outputs: [
      { name: 'report', type: 'Word document / summary', description: 'Structured CEO report in the selected mode' },
    ],
    prompt: 'CEO_Report: [mode]',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-05-10',
    usageNotes:
      'Select a mode before copying. "full" runs a complete cross-portfolio report. Individual portco modes (arden, aaag, playags) scope the report to that company. "quadrant" provides a 2×2 health/priority matrix view.',
    modes: ['arden', 'aaag', 'playags', 'quadrant', 'full'],
    relatedAgents: ['pmo-summary-agent', 'newsletter-agent'],
    portcos: ['arden', 'aaag', 'playags'],
  },
  {
    id: 'pmo-summary-agent',
    name: 'PMO Summary Agent',
    category: 'operations',
    status: 'active',
    shortDescription: 'Runs a cross-portfolio PMO health check across all Monday.com boards.',
    description:
      'The PMO Summary Agent scans all active Monday.com workstream boards and generates a consolidated health report. Output includes item statuses, blockers, overdue tasks, and a confidence score per workstream. Designed for weekly PMO cadences and executive briefings.',
    inputs: [],
    outputs: [
      { name: 'health_report', type: 'markdown', description: 'Workstream health report with status, blockers, and confidence scores per portco' },
    ],
    prompt: 'Run a PMO summary across all boards',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-05-12',
    usageNotes:
      'No inputs required. Paste the prompt directly into Cowork. The agent reads Monday.com board data at runtime — ensure you have Monday.com connected in Cowork before running.',
    relatedAgents: ['ceo-report-agent'],
    portcos: ['arden', 'aaag', 'playags'],
  },
  {
    id: 'portco-news-digest',
    name: 'Portfolio News Digest',
    category: 'research',
    status: 'active',
    shortDescription: 'Summarises recent news coverage for any portfolio company with citations.',
    description:
      'The Portfolio News Digest agent retrieves and summarises recent news, press coverage, and public commentary for a specified portfolio company. Output includes structured summaries, sentiment indicators, and source citations. Ideal for pre-meeting prep or ongoing market monitoring.',
    inputs: [
      { name: 'portco_name', type: 'string', description: 'Name of the portfolio company (e.g. "Arden University", "PlayAGS")' },
      { name: 'date_range', type: 'string', description: 'Time window for news retrieval (e.g. "last 7 days", "last 30 days")' },
    ],
    outputs: [
      { name: 'summary', type: 'markdown', description: 'Structured news summary with sentiment indicators' },
      { name: 'citations', type: 'list', description: 'Source citations with title, URL, and date' },
    ],
    prompt: 'Summarise news for [portco_name] over the [date_range]',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-04-28',
    relatedAgents: ['newsletter-agent', 'ceo-report-agent'],
    portcos: ['arden', 'aaag', 'playags'],
  },
  {
    id: 'deal-memo-drafter',
    name: 'Deal Memo Drafter',
    category: 'analysis',
    status: 'beta',
    shortDescription: 'Drafts structured deal memos from data room documents and deal context.',
    description:
      'The Deal Memo Drafter takes a data room scope and deal context as inputs and produces a structured investment memo draft. Output follows Brightstar\'s standard memo template. Currently in beta — outputs should be reviewed by an analyst before distribution.',
    inputs: [
      { name: 'portco_id', type: 'string', description: 'Portfolio company identifier' },
      { name: 'deal_context', type: 'string', description: 'Brief description of the deal context and scope' },
    ],
    outputs: [
      { name: 'memo_draft', type: 'Word document', description: 'Draft deal memo following Brightstar template' },
      { name: 'sources', type: 'list', description: 'Referenced source documents and excerpts' },
    ],
    prompt: 'Draft a deal memo for [portco_id]: [deal_context]',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-04-15',
    usageNotes:
      'Beta: outputs require analyst review before sharing. Scoped to approved portcos only. Do not include third-party or LP-sensitive data in the deal context field.',
    relatedAgents: ['portco-news-digest'],
  },
  {
    id: 'meeting-notes-summarizer',
    name: 'Meeting Notes Summariser',
    category: 'operations',
    status: 'beta',
    shortDescription: 'Converts raw meeting transcripts into structured action-item summaries.',
    description:
      'Paste in a Granola transcript or raw meeting notes and receive a structured summary with key decisions, action items (owner + due date), open questions, and next steps. Designed to integrate with the Granola → Monday.com workflow in v2.0.',
    inputs: [
      { name: 'transcript', type: 'text', description: 'Raw meeting transcript or notes (paste directly)' },
    ],
    outputs: [
      { name: 'summary', type: 'markdown', description: 'Structured meeting summary with decisions and action items' },
    ],
    prompt: 'Summarise this meeting transcript and extract action items:\n\n[transcript]',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-04-20',
    usageNotes:
      'Replace [transcript] with the full meeting text. Works best with Granola exports. Granola-to-Monday.com automation is planned for v2.0.',
    relatedAgents: ['pmo-summary-agent'],
  },
  {
    id: 'market-analysis-agent',
    name: 'Market Analysis Agent',
    category: 'analysis',
    status: 'coming-soon',
    shortDescription: 'Deep-dive competitive and market analysis for any sector or company.',
    description:
      'The Market Analysis Agent will produce structured competitive landscape analyses, market sizing estimates, and strategic positioning summaries. Combines public market data, news, and internal context. Targeted for Q3 2026.',
    inputs: [
      { name: 'sector', type: 'string', description: 'Target sector or market (e.g. "UK Higher Education", "B2B Auto Remarketing")' },
      { name: 'depth', type: 'enum', description: 'Analysis depth: overview | standard | deep-dive' },
    ],
    outputs: [
      { name: 'analysis', type: 'markdown', description: 'Structured market analysis with competitive landscape' },
    ],
    prompt: 'Run a market analysis for [sector] at [depth] depth',
    owner: 'Hernan Montoya',
    ownerEmail: 'HMontoya@brightstar.ai',
    lastUpdated: '2026-05-01',
    relatedAgents: ['portco-news-digest', 'deal-memo-drafter'],
  },
];

export function getAgentById(id: string): Agent | undefined {
  return AGENTS.find((a) => a.id === id);
}

export function getRelatedAgents(ids: string[]): Agent[] {
  return ids.map((id) => AGENTS.find((a) => a.id === id)).filter(Boolean) as Agent[];
}
