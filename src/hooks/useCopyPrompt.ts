import { useState, useCallback } from 'react';
import { useAuditLog } from './useAuditLog';

interface CopyState {
  copied: boolean;
  copyPrompt: (agentId: string, prompt: string, mode?: string) => Promise<void>;
}

export function useCopyPrompt(): CopyState {
  const [copied, setCopied] = useState(false);
  const { auditCopyPrompt } = useAuditLog();

  const copyPrompt = useCallback(
    async (agentId: string, prompt: string, mode?: string) => {
      try {
        const textToCopy = mode ? prompt.replace('[mode]', mode) : prompt;
        await navigator.clipboard.writeText(textToCopy);
        auditCopyPrompt(agentId, mode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Fallback for browsers without clipboard API
        const el = document.createElement('textarea');
        el.value = mode ? prompt.replace('[mode]', mode) : prompt;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        auditCopyPrompt(agentId, mode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    },
    [auditCopyPrompt],
  );

  return { copied, copyPrompt };
}
