export type AgentStatus = 'active' | 'beta' | 'coming-soon';
export type AgentCategory = 'research' | 'reporting' | 'operations' | 'analysis' | 'other';
export type Portco = 'arden' | 'aaag' | 'playags';
export type Priority = 'P0' | 'P1' | 'P2';
export type SignalStatus = 'stuck' | 'at-risk' | 'on-track';

export interface AgentIO {
  name: string;
  type: string;
  description: string;
}

export interface Agent {
  id: string;
  name: string;
  category: AgentCategory;
  status: AgentStatus;
  shortDescription: string;
  description: string;
  inputs: AgentIO[];
  outputs: AgentIO[];
  prompt: string;
  owner: string;
  ownerEmail: string;
  lastUpdated: string;
  usageNotes?: string;
  relatedAgents?: string[];
  portcos?: Portco[];
  modes?: string[];
  wireframeUrl?: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  sourceInitials: string;
  publishDate: string;
  summary: string;
  categories: string[];
  portfolioRelevance: boolean;
  portfolioTags?: string[];
  url: string;
}

export interface Signal {
  id: string;
  portco: Portco;
  title: string;
  status: SignalStatus;
  priority: Priority;
}

export interface Workstream {
  id: string;
  portco: Portco;
  name: string;
  category: string;
  status: SignalStatus;
  priority: Priority;
  owner: string;
  daysOpen: number;
  lastUpdated: string;
  blockerNote?: string;
}

export interface PortcoHealth {
  portco: Portco;
  label: string;
  sector: string;
  onTrack: number;
  atRisk: number;
  stuck: number;
  lastReportDate: string;
  healthScore: number;
}

export interface AuditEntry {
  userId: string;
  agentId: string;
  action: string;
  timestamp: string;
  metadata?: Record<string, string>;
}
