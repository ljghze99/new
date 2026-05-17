"use client";

import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white relative">
      <main className="pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
