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
      <RaceTickerBar />
      <Header />
      <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
