import { ReactNode, useEffect } from 'react';
import { useMsal, useIsAuthenticated } from '@azure/msal-react';
import { InteractionStatus } from '@azure/msal-browser';
import { DEV_BYPASS_AUTH, loginRequest } from '../lib/msalConfig';

interface RequireAuthProps {
  children: ReactNode;
}

export function RequireAuth({ children }: RequireAuthProps) {
  const { instance, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (
      !DEV_BYPASS_AUTH &&
      !isAuthenticated &&
      inProgress === InteractionStatus.None
    ) {
      instance.loginRedirect(loginRequest).catch(console.error);
    }
  }, [instance, isAuthenticated, inProgress]);

  if (DEV_BYPASS_AUTH) return <>{children}</>;

  if (inProgress !== InteractionStatus.None) {
    return (
      <div className="min-h-screen bg-bs-navy flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-bs-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/60 text-sm">Signing in…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-bs-navy flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-bs-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/60 text-sm">Redirecting to Microsoft login…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
