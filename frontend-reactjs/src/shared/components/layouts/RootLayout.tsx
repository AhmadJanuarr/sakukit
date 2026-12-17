import { useEffect, useRef, useState } from "react";
import { LuMenu } from "react-icons/lu";
import { Outlet, useLocation } from "react-router-dom";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Sidebar } from "../sidebar";
import { RouteBreadcrumb } from "../ui/RouteBreadcrumb";

export const RootLayout = () => {
  useDocumentMeta();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [pathname]);
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main
        ref={mainRef}
        className="bg-base-primary relative isolate flex min-h-screen min-w-0 flex-1 flex-col overflow-y-auto"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-repeat opacity-[0.03]"
          style={{
            backgroundImage: "url('/textures/noise.webp')",
            backgroundSize: "180px",
          }}
        />
        <header className="border-line-strong bg-base-primary sticky top-0 z-30 flex h-14 w-full shrink-0 items-center gap-3 border-b px-4 py-4 backdrop-blur">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            aria-expanded={isSidebarOpen}
            onClick={() => setIsSidebarOpen(true)}
            className="text-ink-primary -ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-black/5 md:hidden"
          >
            <LuMenu className="size-5" />
          </button>
          <RouteBreadcrumb />
        </header>
        <Outlet />
      </main>
    </div>
  );
};
