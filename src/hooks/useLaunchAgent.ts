import { useCallback } from 'react';
import { launchAgent } from '../lib/coworkConfig';
import { useAuditLog } from './useAuditLog';
import { logAuditEvent } from '../lib/auditLogger';
import { useAuth } from './useAuth';

export function useLaunchAgent() {
  const { user } = useAuth();
  const { auditCopyPrompt } = useAuditLog();

  const launch = useCallback(
    (agentId: string, prompt: string, mode?: string) => {
      const resolvedPrompt = mode ? prompt.replace('[mode]', mode) : prompt;
      launchAgent(resolvedPrompt);
      logAuditEvent({
        userId: user?.userId ?? 'anonymous',
        agentId,
        action: 'launch_agent',
        metadata: mode ? { mode } : undefined,
      });
      // Also log a copy_prompt entry for backwards-compat with audit reporting
      auditCopyPrompt(agentId, mode);
    },
    [user, auditCopyPrompt],
  );

  return { launch };
}
