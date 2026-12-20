import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar, { MenuButton } from "./Sidebar";

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isInbox = location.pathname.startsWith("/inbox");

  return (
    <div className="flex min-h-svh bg-offwhite">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
          <MenuButton onClick={() => setOpen(true)} />
          <span className="text-sm font-medium">LeadFlow</span>
        </header>
        <main
          className={
            isInbox ? "min-w-0 flex-1 overflow-hidden" : "min-w-0 flex-1 p-4 md:p-6"
          }
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
