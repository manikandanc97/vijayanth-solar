import type { ReactNode } from "react";
import "@/styles/public-patterns.css";
import { AnimationProvider } from "@/components/animations/animation-provider";
import { Footer } from "@/components/layout/footer";
import { GlobalLoader } from "@/components/layout/global-loader";
import { Header } from "@/components/layout/header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <AnimationProvider hasInitialLoader>
      <GlobalLoader />
      <Header />
      {children}
      <Footer />
    </AnimationProvider>
  );
}
