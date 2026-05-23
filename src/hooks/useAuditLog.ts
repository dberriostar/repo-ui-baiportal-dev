import { useCallback } from 'react';
import { useAuth } from './useAuth';
import { logCopyPrompt, logFilterChip, logPageView, logSearch } from '../lib/auditLogger';

export function useAuditLog() {
  const { user } = useAuth();
  const userId = user?.userId ?? 'anonymous';

  const auditPageView = useCallback(
    (route: string) => logPageView(userId, route),
    [userId],
  );

  const auditCopyPrompt = useCallback(
    (agentId: string, mode?: string) => logCopyPrompt(userId, agentId, mode),
    [userId],
  );

  const auditFilterChip = useCallback(
    (context: string, value: string) => logFilterChip(userId, context, value),
    [userId],
  );

  const auditSearch = useCallback(
    (query: string) => logSearch(userId, query),
    [userId],
  );

  return { auditPageView, auditCopyPrompt, auditFilterChip, auditSearch };
}
