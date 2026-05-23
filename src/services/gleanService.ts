// ── Glean Client API types ────────────────────────────────────────────────────
// Mirrors POST /rest/api/v1/search response shape exactly.
// When wiring up the real API, replace searchKnowledge() below and keep these
// types unchanged — the UI depends only on these interfaces.

export interface GleanSnippet {
  snippet: string;
  mimeType: string;
}

export interface GleanResultMetadata {
  datasource: string;    // "confluence" | "sharepoint" | "gdrive" | "notion"
  documentId: string;
  updateTime: string;    // ISO 8601
  createTime: string;    // ISO 8601
  author: { name: string };
  container: string;     // folder, space, or site name
  objectType: string;    // "article" | "document" | "spreadsheet" | "presentation" | "page"
  mimeType: string;
}

export interface GleanSearchResult {
  title: string;
  url: string;
  snippets: GleanSnippet[];
  metadata: GleanResultMetadata;
}

export interface GleanSearchResponse {
  requestID: string;
  hasMoreResults: boolean;
  results: GleanSearchResult[];
}

// ── Mock document corpus ──────────────────────────────────────────────────────
// 12 Brightstar-relevant documents across all four datasources.
// TODO: delete this block when the real Glean workspace is connected.

const MOCK_DOCS: GleanSearchResult[] = [
  // ── Confluence ──────────────────────────────────────────────────────────────
  {
    title: 'AI Vendor Evaluation Framework',
    url: 'https://brightstar.atlassian.net/wiki/spaces/AIL/pages/1001',
    snippets: [{
      snippet: 'This framework outlines the criteria and methodology for evaluating AI vendors and tools across Brightstar\'s portfolio companies. Covers security posture, integration capability, pricing tiers, data residency requirements, and fit-for-purpose scoring against defined use cases.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'confluence',
      documentId: 'conf-1001',
      updateTime: '2026-05-10T09:15:00Z',
      createTime: '2026-03-01T11:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab · Product',
      objectType: 'article',
      mimeType: 'text/html',
    },
  },
  {
    title: 'Monday.com Implementation Guide — AI Lab Boards',
    url: 'https://brightstar.atlassian.net/wiki/spaces/AIL/pages/1002',
    snippets: [{
      snippet: 'Step-by-step guide to setting up Monday.com workstreams for portfolio company monitoring. Includes board templates, column configurations, automation rules, and best practices for AI Lab workflows and PMO reporting cadences.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'confluence',
      documentId: 'conf-1002',
      updateTime: '2026-05-02T14:30:00Z',
      createTime: '2026-02-14T10:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab · Operations',
      objectType: 'article',
      mimeType: 'text/html',
    },
  },
  {
    title: 'Agent Governance & Review Process',
    url: 'https://brightstar.atlassian.net/wiki/spaces/AIL/pages/1003',
    snippets: [{
      snippet: 'Defines the end-to-end lifecycle for AI agents within the BAI platform: proposal, security review, staging, publication, and deprecation. Includes the 5-business-day review SLA, intake form requirements, and version control policy.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'confluence',
      documentId: 'conf-1003',
      updateTime: '2026-04-28T08:00:00Z',
      createTime: '2026-01-20T09:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab · Governance',
      objectType: 'article',
      mimeType: 'text/html',
    },
  },
  // ── SharePoint ───────────────────────────────────────────────────────────────
  {
    title: 'Arden University — Board Pack Q1 2026',
    url: 'https://brightstarai.sharepoint.com/sites/Portfolio/Arden/BoardPacks/Q1-2026.pdf',
    snippets: [{
      snippet: 'Q1 2026 board pack for Arden University. Covers financial performance against budget, student enrolment updates, digital transformation programme progress, distance learning expansion proposal, and strategic milestones for the calendar year.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'sharepoint',
      documentId: 'sp-2001',
      updateTime: '2026-04-15T16:00:00Z',
      createTime: '2026-04-01T09:00:00Z',
      author: { name: 'Sarah Chen' },
      container: 'Portfolio / Arden / Board Packs',
      objectType: 'document',
      mimeType: 'application/pdf',
    },
  },
  {
    title: 'AAAG Strategic Plan 2025–2027',
    url: 'https://brightstarai.sharepoint.com/sites/Portfolio/AAAG/Strategy/StrategicPlan-2025-2027.docx',
    snippets: [{
      snippet: 'Three-year strategic roadmap for America\'s Auto Auction Group. Highlights EV auction lane expansion, technology modernisation programme, B2B digital buyer experience transformation, and market share growth targets across key US regions.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'sharepoint',
      documentId: 'sp-2002',
      updateTime: '2026-03-20T11:00:00Z',
      createTime: '2025-11-01T10:00:00Z',
      author: { name: 'David Kim' },
      container: 'Portfolio / AAAG / Strategy',
      objectType: 'document',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
  },
  {
    title: 'PlayAGS Financial Model FY26',
    url: 'https://brightstarai.sharepoint.com/sites/Portfolio/PlayAGS/Finance/FY26-Model.xlsx',
    snippets: [{
      snippet: 'FY2026 financial model for PlayAGS including revenue projections by product line, EBITDA bridge, capex assumptions, and sensitivity analysis across core EGM and adjacency market scenarios. Includes operator renewal pipeline assumptions.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'sharepoint',
      documentId: 'sp-2003',
      updateTime: '2026-05-01T17:30:00Z',
      createTime: '2026-01-10T09:00:00Z',
      author: { name: 'Rachel Wong' },
      container: 'Portfolio / PlayAGS / Finance',
      objectType: 'spreadsheet',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  },
  // ── Google Drive ─────────────────────────────────────────────────────────────
  {
    title: 'AI Lab — Onboarding Guide 2026',
    url: 'https://drive.google.com/file/d/1aBcDeFgH2026onboarding/view',
    snippets: [{
      snippet: 'Complete onboarding guide for AI Lab team members. Covers tool access setup (Cowork, Monday.com, SharePoint, Confluence), agent usage guidelines, security and data handling policies, escalation contacts, and key Brightstar AI Lab processes.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'gdrive',
      documentId: 'gd-3001',
      updateTime: '2026-05-05T10:00:00Z',
      createTime: '2026-01-15T09:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab Team',
      objectType: 'document',
      mimeType: 'application/vnd.google-apps.document',
    },
  },
  {
    title: 'Q2 Portfolio Review — All Portcos',
    url: 'https://drive.google.com/file/d/1Q2PortfolioReviewAllPortcos/view',
    snippets: [{
      snippet: 'Cross-portfolio Q2 2026 performance review covering Arden University, AAAG, and PlayAGS. Includes workstream health summary, AI adoption metrics, key risks and opportunities, and recommended CEO actions for the coming quarter.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'gdrive',
      documentId: 'gd-3002',
      updateTime: '2026-05-12T14:00:00Z',
      createTime: '2026-04-28T09:00:00Z',
      author: { name: 'Yang Li' },
      container: 'Leadership / Reviews',
      objectType: 'presentation',
      mimeType: 'application/vnd.google-apps.presentation',
    },
  },
  {
    title: 'AI Readiness Assessment — Portfolio Template',
    url: 'https://drive.google.com/file/d/1AIReadinessTemplatePortco/view',
    snippets: [{
      snippet: 'Standardised template for assessing AI readiness across portfolio companies. Evaluates data maturity, talent capability, process digitisation level, and cultural readiness on a 1–5 scale. Generates an overall readiness score and recommended acceleration actions.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'gdrive',
      documentId: 'gd-3003',
      updateTime: '2026-04-20T11:00:00Z',
      createTime: '2026-02-01T09:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab / Templates',
      objectType: 'spreadsheet',
      mimeType: 'application/vnd.google-apps.spreadsheet',
    },
  },
  // ── Notion ───────────────────────────────────────────────────────────────────
  {
    title: 'Cowork Usage Guidelines & Best Practices',
    url: 'https://www.notion.so/brightstar/cowork-guidelines-2026',
    snippets: [{
      snippet: 'Guidelines for using Cowork (Claude) across Brightstar AI operations. Covers prompt engineering best practices, confidential data handling rules, agent invocation patterns, and a definitive list of content categories that must not be submitted to external AI services.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'notion',
      documentId: 'ntn-4001',
      updateTime: '2026-05-08T09:00:00Z',
      createTime: '2026-02-10T10:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab Wiki',
      objectType: 'page',
      mimeType: 'text/html',
    },
  },
  {
    title: 'BAI Portal — Product Roadmap Notes Q2 2026',
    url: 'https://www.notion.so/brightstar/bai-portal-roadmap-q2-2026',
    snippets: [{
      snippet: 'Working notes on the BAI Portal product roadmap. Covers v1.0 launch scope, v2.0 blocked features (Cowork deep-link, SharePoint financial pipeline), open questions on AIOps access control, and Q3 2026 planning priorities for the AI Lab team.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'notion',
      documentId: 'ntn-4002',
      updateTime: '2026-05-16T15:00:00Z',
      createTime: '2026-03-15T09:00:00Z',
      author: { name: 'Hernan Montoya' },
      container: 'AI Lab Wiki',
      objectType: 'page',
      mimeType: 'text/html',
    },
  },
  {
    title: 'Portfolio Company Data Handling Policy',
    url: 'https://www.notion.so/brightstar/portco-data-handling-policy',
    snippets: [{
      snippet: 'Data governance policy for handling portfolio company information within Brightstar systems. Defines sensitivity tiers (Public / Internal / Portfolio-Confidential / Restricted), access control requirements, encryption obligations, and quarterly audit review cadence.',
      mimeType: 'text/plain',
    }],
    metadata: {
      datasource: 'notion',
      documentId: 'ntn-4003',
      updateTime: '2026-04-10T10:00:00Z',
      createTime: '2025-12-01T09:00:00Z',
      author: { name: 'Legal Team' },
      container: 'Legal & Compliance',
      objectType: 'page',
      mimeType: 'text/html',
    },
  },
];

// ── Hardcoded Ask AI answers ──────────────────────────────────────────────────
// TODO: replace with POST /rest/api/v1/chat or Glean Chat API when available.

function buildAIAnswer(question: string): string {
  const q = question.toLowerCase();

  if (/arden|university|higher.?ed|enrolment|distance.?learn/.test(q)) {
    return 'Arden University\'s most recent board pack (SharePoint, Q1 2026) covers digital transformation progress and enrolment performance. The Q2 Portfolio Review also includes an Arden workstream health summary. For financial detail, the board pack is the primary source.';
  }
  if (/aaag|auto.?auction|ev.?lane|remarketing/.test(q)) {
    return 'The AAAG Strategic Plan 2025–2027 (SharePoint) outlines the EV lane expansion and digital buyer experience roadmap. The Q2 Portfolio Review includes current workstream status. Key blocker: X-Ray partnership contracting is currently stuck pending legal review.';
  }
  if (/playags|gaming|egm|casino|slots/.test(q)) {
    return 'The PlayAGS Financial Model FY26 (SharePoint) covers revenue projections and EBITDA assumptions. The Q2 Portfolio Review notes the AGS Nova launch is on track, while the Sr. Engineer hire and Everi integration are flagged as risks. Compliance audit remediation is due 30 May.';
  }
  if (/agent|cowork|governance|review.?process|lifecycle/.test(q)) {
    return 'The Agent Governance & Review Process (Confluence) defines the full agent lifecycle including the 5-day review SLA and intake requirements. Cowork Usage Guidelines (Notion) cover prompt best practices and data handling rules. The AI Vendor Evaluation Framework covers tool selection criteria.';
  }
  if (/data|policy|security|compliance|sensitiv|restrict/.test(q)) {
    return 'The Portfolio Company Data Handling Policy (Notion) defines four sensitivity tiers and access control requirements. The Agent Governance doc covers security review criteria for AI agents. For tool-specific data handling, see Cowork Usage Guidelines.';
  }
  if (/onboard|new.?team|setup|access/.test(q)) {
    return 'The AI Lab Onboarding Guide 2026 (Google Drive) covers tool access setup for Cowork, Monday.com, SharePoint, and Confluence. It includes key contacts and the escalation path for access issues.';
  }
  if (/roadmap|plan|q2|q3|2026|milestone/.test(q)) {
    return 'The BAI Portal Roadmap Notes (Notion, updated 16 May) track v1.0 launch status, v2.0 blockers (Cowork deep-link, SharePoint pipeline), and Q3 planning priorities. The AAAG Strategic Plan and AI Vendor Evaluation Framework also contain forward-looking planning content.';
  }

  return `I searched your knowledge base for "${question}" across Confluence, SharePoint, Google Drive, and Notion. The most recently updated documents are: BAI Portal Roadmap Notes (Notion, 16 May), Q2 Portfolio Review (Google Drive, 12 May), and AI Lab Onboarding Guide (Google Drive, 5 May). Try a more specific term or use the source filters to narrow results.`;
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function searchKnowledge(
  query: string,
  datasources?: string[],
): Promise<GleanSearchResponse> {
  // Simulate realistic API latency
  await new Promise((r) => setTimeout(r, 380));

  const q = query.toLowerCase().trim();

  let results = [...MOCK_DOCS];

  if (datasources && datasources.length > 0) {
    results = results.filter((r) => datasources.includes(r.metadata.datasource));
  }

  if (q) {
    results = results.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.snippets.some((s) => s.snippet.toLowerCase().includes(q)) ||
        r.metadata.container.toLowerCase().includes(q) ||
        r.metadata.author.name.toLowerCase().includes(q) ||
        r.metadata.datasource.toLowerCase().includes(q),
    );
  }

  return {
    requestID: `req_${Date.now().toString(36)}_mock`,
    hasMoreResults: false,
    results,
  };
}

export async function askAI(question: string): Promise<string> {
  // TODO: replace with Glean Chat API or internal LLM endpoint
  await new Promise((r) => setTimeout(r, 900));
  return buildAIAnswer(question);
}
