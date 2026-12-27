import { Suspense, type ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileBottomNav } from "./MobileBottomNav";
import { RaceTickerBar } from "./RaceTickerBar";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-f1-bg text-f1-text">
      {/* Opaque status-bar shield keeps scrolling content and sticky header clear of native top bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[var(--f1-safe-top)] bg-f1-bg-alt transition-colors dark:bg-f1-carbon-deep"
      />
      {/* Unified Sticky Top Chrome (Ticker Bar + Main Header) so top controls stay visible while scrolling */}
      <div className="sticky top-0 z-40">
        <RaceTickerBar />
        <Header />
      </div>
      <main className="w-full flex-1 px-4 pt-6 pb-14 sm:px-6 sm:pt-8 md:pb-8 lg:px-10">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
