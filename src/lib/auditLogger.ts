import { AuditEntry } from '../types';

// In-memory audit log — wire up to Azure Monitor / Log Analytics in v2.0
// TODO (DevOps): Replace with Azure Application Insights or Log Analytics write endpoint
const auditLog: AuditEntry[] = [];

export function logAuditEvent(entry: Omit<AuditEntry, 'timestamp'>): void {
  const fullEntry: AuditEntry = {
    ...entry,
    timestamp: new Date().toISOString(),
  };
  auditLog.push(fullEntry);

  // Emit to console in dev for visibility
  if (import.meta.env.DEV) {
    console.info('[AUDIT]', fullEntry);
  }
}

// Read-only access for admin views (future)
export function getAuditLog(): Readonly<AuditEntry[]> {
  return auditLog;
}

export function logPageView(userId: string, route: string): void {
  logAuditEvent({ userId, agentId: 'system', action: `page_view:${route}` });
}

export function logCopyPrompt(userId: string, agentId: string, mode?: string): void {
  logAuditEvent({
    userId,
    agentId,
    action: 'copy_prompt',
    metadata: mode ? { mode } : undefined,
  });
}

export function logFilterChip(userId: string, context: string, value: string): void {
  logAuditEvent({ userId, agentId: 'system', action: 'filter_chip', metadata: { context, value } });
}

export function logSearch(userId: string, query: string): void {
  logAuditEvent({ userId, agentId: 'system', action: 'search', metadata: { query } });
}
