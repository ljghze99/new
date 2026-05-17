"use client";

import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-lg mx-auto min-h-screen bg-white relative">
      <main className="pb-16">{children}</main>
      <BottomNav />
    </div>
  );
}
