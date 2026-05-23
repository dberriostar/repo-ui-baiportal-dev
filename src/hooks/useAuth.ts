import { useMsal, useIsAuthenticated } from '@azure/msal-react';
import { DEV_BYPASS_AUTH } from '../lib/msalConfig';

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  initials: string;
}

const DEV_USER: AuthUser = {
  userId: 'dev-user',
  name: 'Dev User',
  email: 'dev@brightstar.ai',
  initials: 'DU',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
}

export function useAuth(): { user: AuthUser | null; isAuthenticated: boolean } {
  const { accounts } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  if (DEV_BYPASS_AUTH) {
    return { user: DEV_USER, isAuthenticated: true };
  }

  if (!isAuthenticated || accounts.length === 0) {
    return { user: null, isAuthenticated: false };
  }

  const account = accounts[0];
  const name = account.name ?? account.username ?? 'Brightstar User';
  const email = account.username ?? '';

  return {
    isAuthenticated: true,
    user: {
      userId: account.homeAccountId,
      name,
      email,
      initials: getInitials(name),
    },
  };
}
