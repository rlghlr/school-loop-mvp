"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import RightRail from "@/components/RightRail";
import MobileBottomNav from "@/components/MobileBottomNav";
import LoginModal from "@/components/LoginModal";
import ComposeModal from "@/components/ComposeModal";
import LoopModal from "@/components/LoopModal";
import { useStore } from "@/contexts/StoreContext";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setNav } = useStore();

  useEffect(() => {
    const handleRouteState = () => {
      if (pathname === "/") {
        if (window.location.hash === "#loop-now") {
          setNav("loop");
          setTimeout(() => {
            const el = document.getElementById("loop-now");
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }, 100);
        } else {
          setNav("home");
        }
      } else if (pathname === "/school-space") {
        setNav("school");
      } else if (pathname === "/explore") {
        setNav("explore");
      } else if (pathname === "/notifications") {
        setNav("alerts");
      } else if (pathname === "/profile") {
        setNav("profile");
      } else if (pathname === "/badge") {
        setNav("badge");
      } else if (pathname === "/messages") {
        setNav("messages");
      }
    };

    handleRouteState();

    window.addEventListener("hashchange", handleRouteState);
    return () => {
      window.removeEventListener("hashchange", handleRouteState);
    };
  }, [pathname, setNav]);

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px]">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar />

        <div className="flex min-w-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 pb-24 lg:px-6 lg:pb-16">
            {children}
          </div>

          <RightRail />
        </div>
      </main>

      <MobileBottomNav />

      <LoginModal />
      <ComposeModal />
      <LoopModal />
    </div>
  );
}
