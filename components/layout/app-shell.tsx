"use client";

import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-2xl mx-auto min-h-screen bg-white relative shadow-sm">
      <main className="pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
