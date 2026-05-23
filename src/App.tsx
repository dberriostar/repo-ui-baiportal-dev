import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MsalProvider } from '@azure/msal-react';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from './lib/msalConfig';
import { RequireAuth } from './components/RequireAuth';
import { Home } from './pages/Home';
import { AgentDetail } from './pages/AgentDetail';
import { AIOps } from './pages/AIOps';
import { Knowledge } from './pages/Knowledge';
import { News } from './pages/News';

const msalInstance = new PublicClientApplication(msalConfig);

export function App() {
  return (
    <MsalProvider instance={msalInstance}>
      <RequireAuth>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/agents/:id" element={<AgentDetail />} />
            <Route path="/aiops" element={<AIOps />} />
            <Route path="/knowledge" element={<Knowledge />} />
            <Route path="/news" element={<News />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </RequireAuth>
    </MsalProvider>
  );
}
