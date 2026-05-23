import { ReactNode } from 'react';
import { NavBar } from './NavBar';
import { SecurityBanner } from './SecurityBanner';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-bs-bg flex flex-col">
      <NavBar />
      <SecurityBanner />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
