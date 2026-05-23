// TODO (v2.0): Replace with confirmed Cowork deep-link format once the API spec is available.
// Tracked in SETUP.md under "v2.0 Wiring Points — Cowork deep-link launch".
//
// To wire up: set VITE_COWORK_URL in your .env.local (and Azure Static Web Apps config).
// If the deep-link format uses a query parameter, also set VITE_COWORK_PROMPT_PARAM.
// Example .env.local:
//   VITE_COWORK_URL=https://cowork.example.com/chat
//   VITE_COWORK_PROMPT_PARAM=prompt

const COWORK_BASE_URL = import.meta.env.VITE_COWORK_URL as string | undefined;
const COWORK_PROMPT_PARAM = (import.meta.env.VITE_COWORK_PROMPT_PARAM as string | undefined) ?? 'prompt';

export function buildLaunchUrl(promptText: string): { url: string; confirmed: boolean } {
  if (!COWORK_BASE_URL) {
    console.warn(
      '[BAI Portal] Cowork launch URL not configured. ' +
      'Set VITE_COWORK_URL in your environment to enable deep-link launching. ' +
      'Falling back to base URL. See SETUP.md for details.',
    );
    return { url: '', confirmed: false };
  }

  const url = new URL(COWORK_BASE_URL);
  url.searchParams.set(COWORK_PROMPT_PARAM, promptText);
  return { url: url.toString(), confirmed: true };
}

export function launchAgent(promptText: string): void {
  const { url, confirmed } = buildLaunchUrl(promptText);

  if (!confirmed || !url) {
    if (COWORK_BASE_URL) {
      window.open(COWORK_BASE_URL, '_blank', 'noopener,noreferrer');
    } else {
      console.warn(
        '[BAI Portal] Cannot launch agent — VITE_COWORK_URL is not set. ' +
        'User must copy the prompt manually.',
      );
    }
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}
