import React from 'react';
import { HorizontalNavigation } from './HorizontalNavigation';

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * AppLayout provides the consistent layout structure across all pages
 * with horizontal navigation and full-width content area
 */
export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Horizontal Navigation */}
      <HorizontalNavigation />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Page Content */}
        <div className="max-w-7xl mx-auto p-6">{children}</div>
      </main>
    </div>
  );
}
